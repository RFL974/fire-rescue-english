import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const path = process.env.FRE_PLAYWRIGHT;
const {chromium,webkit} = await import(path ? pathToFileURL(resolve(path)).href : "playwright");
const origin = process.env.FRE_URL || "http://127.0.0.1:4187/";
const {version} = JSON.parse(await readFile(new URL("../package.json",import.meta.url),"utf8"));
const key = "fire-rescue-english.progress";
const widths = [320,360,375,390,393,414,430,768,1280];
const zone = (page,id) => page.locator('[data-zone="' + id + '"]');
const pressed = (locator) => locator.getAttribute("aria-pressed").then((value) => value === "true");
const state = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)),key);
const gestureSizes = (height) => ({height,width:390});

async function exercise(page,id,changes = {}) {
  await page.evaluate(({key,id,changes}) => {
    const data = JSON.parse(localStorage.getItem(key));
    const ids = [id,...FRE_LEARNING.select(data,9,{exclude:[id]}).map((entry) => entry.id)];
    FRE_PROGRESS.activateMission(data,{kind:"episode",episodeId:"visual-qa-" + id,title:"Mission de recette",ids,
      index:0,answers:[],startedAt:new Date().toISOString(),practice:FRE_PRACTICE.initial(),seconds:0,...changes});
    data.resumeOnLaunch = "mission";
    localStorage.setItem(key,JSON.stringify(data));
  },{key,id,changes});
  await page.reload();
  await page.locator(".diagram-board").waitFor();
}

async function align(page,sourceSelector) {
  await page.evaluate((selector) => window.scrollBy(0,document.querySelector(selector).getBoundingClientRect().top-135),sourceSelector);
}
async function point(locator) {
  const box = await locator.boundingBox();
  return {x:Math.round(box.x + box.width/2),y:Math.round(box.y + box.height/2)};
}
async function down(page,selector,type,xy,id) {
  await page.locator(selector).evaluate((el,{type,xy,id}) => {
    el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:"touch",pointerId:id,
      isPrimary:true,clientX:xy.x,clientY:xy.y}));
  },{type,xy,id});
}

async function auditRenderedZones(page) {
  const inventory = await page.evaluate(() => {
    const boards = FRE_BOARDS.boards;
    const items = FRE_LEARNING.all.filter((item) => !item.retired);
    const relevant = [];
    for (const q of items) {
      if (q.visual) relevant.push({id:q.id,board:q.visual.boardId,keys:q.visual.keys,kind:q.visual.sound ? "audio" : "mot"});
      if (q.placement) relevant.push({id:q.id,board:q.placement.board,keys:q.placement.keys,kind:"symptômes"});
      if (q.anatomyDialogue) relevant.push({id:q.id,board:q.anatomyDialogue.board,keys:q.anatomyDialogue.keys,kind:"dialogue"});
    }
    const forms = [...new Map(relevant.map((entry) => [entry.board + ":" + entry.keys.slice().sort().join(","),entry])).values()];
    return {boards:Object.keys(boards).length, forms,
      kinds:Object.fromEntries(["audio","mot","symptômes","dialogue"].map((kind) => [kind,relevant.filter((entry) => entry.kind === kind).length]))};
  });
  const defects = [];
  for (const width of widths) {
    await page.setViewportSize({width,height:width < 700 ? 780 : 920});
    defects.push(...await page.evaluate(({width,forms}) => {
      const bad = [];
      const activity = document.querySelector(".diagram-activity");
      const sample = document.createElement("section");
      activity.replaceWith(sample);
      for (const {id,board,keys} of forms) {
        sample.innerHTML = FRE_DIAGRAMS.render(board,keys);
        const box = sample.querySelector(".diagram-board");
        const art = box.querySelector("svg");
        const rect = box.getBoundingClientRect();
        // Compare geometry. The play-through below also tests actual coordinate hit testing.
        const zones = [...box.querySelectorAll("button")];
        if (!art.childElementCount || zones.length !== keys.length ||
            document.documentElement.scrollWidth > width ||
            zones.some((button) => {
              const area = button.getBoundingClientRect();
              const cx = area.left + area.width/2, cy = area.top + area.height/2;
              return area.width < 44 || area.height < 44 || cx < rect.left || cx > rect.right || cy < rect.top || cy > rect.bottom;
            })) bad.push(id + "/" + board + "/" + width);
      }
      sample.replaceWith(activity);
      return bad;
    },{width,forms:inventory.forms}));
  }
  assert.deepEqual(defects,[]);
  await page.setViewportSize(gestureSizes(844));
  return inventory;
}

for (const [label,engine,options] of [["Chromium",chromium,{channel:"chromium",args:["--disable-gpu"]}],["WebKit",webkit,{}]]) {
  const browser = await engine.launch(options);
  try {
    const context = await browser.newContext({viewport:gestureSizes(844),hasTouch:true,isMobile:true,reducedMotion:"reduce"});
    context.setDefaultTimeout(7500);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror",(error) => errors.push(error.message));
    await context.addInitScript(() => {
      window.__spoken = [];
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      Object.defineProperty(window,"speechSynthesis",{value:{
        getVoices:() => [{name:"Test English UK",lang:"en-GB",voiceURI:"test",localService:true}],
        cancel() {},addEventListener() {},
        speak(utterance) { window.__spoken.push(utterance.text); utterance.onstart?.(); }
      }});
    });
    assert.equal((await page.goto(origin)).status(),200);
    assert.ok(await page.locator('script[src="app.js?v=' + version + '"]').count());
    await page.getByRole("button",{name:"Je suis prêt à commencer"}).tap();

    await exercise(page,"BV01");
    const inventory = await auditRenderedZones(page);
    const validation = page.getByRole("button",{name:"Valider",exact:true});
    const exerciseBefore = await state(page);
    assert.equal(await page.locator("[data-drag-label]").count(),0);
    assert.doesNotMatch(await page.locator("main").innerText(),/Étiquette audio|poignée|My right shoulder/);
    await page.getByRole("button",{name:"Écouter",exact:true}).tap();
    await zone(page,"l-shoulder").tap();
    assert.equal(await pressed(zone(page,"l-shoulder")),true);
    await zone(page,"r-shoulder").tap();
    assert.equal(await pressed(zone(page,"r-shoulder")),true);
    assert.equal((await state(page)).history.length,exerciseBefore.history.length);
    assert.equal((await state(page)).xp,exerciseBefore.xp);
    await page.reload();
    assert.equal(await pressed(zone(page,"r-shoulder")),true);
    await validation.tap();
    assert.equal((await state(page)).history.length,exerciseBefore.history.length+1);
    await page.reload();
    assert.equal(await validation.count(),0);
    assert.equal((await state(page)).history.length,exerciseBefore.history.length+1);

    await exercise(page,"BV10");
    const chip = "[data-drag-label]";
    const word = page.locator(chip + " [lang=en]");
    await align(page,chip);
    assert.equal(await word.innerText(),"Right wingtip");
    assert.equal(await page.locator(".diagram-cue").count(),1);
    const from = await point(word);
    await down(page,chip + " [lang=en]","pointerdown",from,41);
    await page.locator("#pronunciation").waitFor();
    await down(page,chip + " [lang=en]","pointerup",from,41);
    assert.equal(await page.locator("[data-sound-word]").innerText(),"wingtip");
    assert.equal(await page.locator("[data-sound-definition]").isVisible(),false);
    assert.equal(await pressed(page.locator(chip)),false);
    assert.equal((await state(page)).active.visualTarget,"");
    await page.getByRole("button",{name:"Fermer",exact:true}).tap();
    let to = await point(zone(page,"r-wingtip"));
    await down(page,chip,"pointerdown",from,42);
    await down(page,chip,"pointermove",to,42);
    await page.locator(".drag-ghost").waitFor();
    await down(page,chip,"pointercancel",to,42);
    assert.equal(await page.locator(".drag-ghost").count(),0);
    assert.equal((await state(page)).active.visualTarget,"");
    await down(page,chip,"pointerdown",from,43);
    await down(page,chip,"pointermove",to,43);
    await page.waitForTimeout(540);
    assert.equal(await page.locator("#pronunciation").isVisible(),false);
    to = await point(zone(page,"r-wingtip"));
    await down(page,chip,"pointerup",to,43);
    assert.equal((await state(page)).active.visualTarget,"r-wingtip");
    assert.equal((await state(page)).active.result,null);
    assert.equal(await page.locator(".diagram-cue").count(),0);

    await page.setViewportSize(gestureSizes(610));
    await exercise(page,"BV17");
    await align(page,chip);
    const scrollBefore = await page.evaluate(() => scrollY);
    const taxiChip = await point(page.locator(chip));
    const nearBottom = {x:taxiChip.x,y:535};
    await down(page,chip,"pointerdown",taxiChip,44);
    await down(page,chip,"pointermove",nearBottom,44);
    await page.waitForFunction((initial) => scrollY > initial + 30,scrollBefore);
    await down(page,chip,"pointercancel",nearBottom,44);
    assert.equal(await page.locator(".drag-ghost").count(),0);
    assert.equal((await state(page)).active.visualTarget,"");
    await page.setViewportSize(gestureSizes(844));
    await page.locator(chip).focus();
    await page.keyboard.press("Enter");
    await zone(page,"taxiway").focus();
    await page.keyboard.press("Enter");
    assert.equal(await pressed(zone(page,"taxiway")),true);
    await validation.tap();

    await exercise(page,"BV24");
    await page.locator(chip).tap();
    await zone(page,"oxygen").tap();
    assert.equal(await pressed(zone(page,"oxygen")),true);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await page.reload();
    assert.equal(await pressed(zone(page,"oxygen")),true);
    await validation.tap();
    await context.setOffline(false);

    await exercise(page,"C4-MAP-01",{practice:{selected:{0:"pain",1:"burn"},armed:1,heard:1,placed:{}}});
    const beforeMap = await state(page);
    await page.locator('[data-map-label="0"]').tap();
    await zone(page,"l-knee").tap();
    await page.locator('[data-map-label="1"]').tap();
    await zone(page,"r-hand").tap();
    await zone(page,"l-hand").tap();
    await page.locator('[data-map-clear="1"]').tap();
    assert.equal((await state(page)).active.practice.placed[1],undefined);
    assert.equal(await page.locator('[data-map-clear="1"]').count(),0);
    await zone(page,"r-hand").tap();
    await page.reload();
    assert.deepEqual((await state(page)).active.practice.placed,{"0":"l-knee","1":"r-hand"});
    assert.equal((await state(page)).history.length,beforeMap.history.length);
    await page.getByRole("button",{name:"Vérifier mes associations"}).tap();
    assert.match(await page.locator("#feedback-zone").innerText(),/8 \/ 8/);

    await exercise(page,"C4-MAP-31",{practice:{selected:{0:"pain"},armed:0,heard:1,placed:{}}});
    assert.equal(await page.locator("[data-drag-label]").count(),0);
    await zone(page,"l-ankle").tap();
    assert.equal((await state(page)).active.practice.placed[0],"l-ankle");
    await page.getByRole("button",{name:"Vérifier mes associations"}).tap();
    assert.match(await page.locator("#feedback-zone").innerText(),/4 \/ 4/);
    assert.deepEqual(errors,[]);
    console.log(label + " · " + inventory.boards + " planches, " + inventory.forms.length + " configurations × 9 largeurs · " +
      JSON.stringify(inventory.kinds) + " · toucher, clavier, glisser simulé, annulation, prononciation, reprise et PWA.");
  } finally { await browser.close(); }
}
