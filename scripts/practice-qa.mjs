import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = process.env.FRE_PLAYWRIGHT;
const { chromium,webkit } = await import(modulePath ? pathToFileURL(resolve(modulePath)).href : "playwright");
const {version} = JSON.parse(await readFile(new URL("../package.json",import.meta.url),"utf8"));
const origin = process.env.FRE_URL || "http://127.0.0.1:4187/";
const shots = process.env.FRE_SCREENSHOTS;
const key = "fire-rescue-english.progress";
const widths = [320,360,375,390,393,414,430,768,1280];
const button = (page,name) => page.getByRole("button",{ name,exact:true });
const get = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)),key);
const expectStage = (page) => page.locator(".mission-meta").innerText().then((text) => assert.match(text,/1\/10/));

async function choose(page,world,id) {
  await button(page,"Missions").tap();
  await page.locator('[data-world="' + world + '"]').tap();
  if (await page.locator('[data-start="' + id + '"]').count()) {
    await page.locator('[data-start="' + id + '"]').tap();
    return;
  }
  // Variants normally run through dedicated missions. Seed the first step to make this fixture deterministic.
  await page.evaluate(({key,id}) => {
    const data = JSON.parse(localStorage.getItem(key));
    const model = window.FRE_PROGRESS;
    const ids = [id,...window.FRE_LEARNING.select(data,9,{exclude:[id]}).map(({id}) => id)];
    model.activateMission(data,{kind:"episode",episodeId:"qa-"+id,title:"Situation de recette",ids,index:0,answers:[],
      startedAt:new Date().toISOString(),practice:window.FRE_PRACTICE.initial(),seconds:0});
    data.resumeOnLaunch = "mission";
    localStorage.setItem(key,JSON.stringify(data));
  },{key,id});
  await page.reload();
}
async function viewport(page,label) {
  for (const width of widths) {
    await page.setViewportSize({width,height:width < 700 ? 780 : 920});
    const result = await page.evaluate(() => ({
      width:innerWidth,document:document.documentElement.scrollWidth,
      touch:[...document.querySelectorAll(".diagram-zone,.diagram-chip,.practice-audio .audio-controls button:not([data-action=stop-audio])")].every((button) => button.offsetHeight >= 44)
    }));
    assert.ok(result.document <= result.width,label + " déborde à " + width + " px");
    assert.ok(result.touch,label + " cible tactile trop courte à " + width + " px");
  }
  await page.setViewportSize({width:390,height:844});
}
async function shot(page,name) {
  if (!shots) return;
  const focus = {
    "05-correction-par-information":"#feedback-zone .feedback","08-dialogue-anatomique":".transmissions",
    "10-associations-face":".body-token","11-correction-lateralite":"#feedback-zone .feedback","12-dos":".anatomy-map",
    "13-progression":".practice-report","14-prononciation-main":"#pronunciation","15-relais":".practice-audio"
  }[name];
  if (focus) await page.evaluate((selector) => {
    const element = document.querySelector(selector);
    if (element && element.getBoundingClientRect().top > 550) window.scrollBy(0,element.getBoundingClientRect().top - 180);
  },focus);
  else await page.evaluate(() => window.scrollTo(0,0));
  await page.screenshot({path:resolve(shots,"chantier-4-" + name + ".png"),animations:"disabled"});
}
async function drag(page,sourceSelector,targetSelector,pointer) {
  await page.evaluate(({sourceSelector,targetSelector}) => {
    const source = document.querySelector(sourceSelector);
    const target = document.querySelector(targetSelector);
    const top = Math.min(source.getBoundingClientRect().top,target.getBoundingClientRect().top);
    window.scrollBy(0,top-135);
  },{sourceSelector,targetSelector});
  const source = await page.locator(sourceSelector).boundingBox();
  const target = await page.locator(targetSelector).boundingBox();
  const point = (r) => ({x:r.x+r.width/2,y:r.y+r.height/2});
  const from = point(source);
  const to = point(target);
  if (pointer === "mouse") {
    await page.mouse.move(from.x,from.y); await page.mouse.down();
    await page.mouse.move(to.x,to.y,{steps:5}); await page.mouse.up();
    return;
  }
  await page.evaluate(({sourceSelector,from,to}) => {
    const handle = document.querySelector(sourceSelector);
    for (const [type,c] of [["pointerdown",from],["pointermove",to],["pointerup",to]]) {
      handle.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:"touch",pointerId:53,isPrimary:true,clientX:c.x,clientY:c.y}));
    }
  },{sourceSelector,from,to});
}

if (shots) await mkdir(shots,{recursive:true});
for (const [name,engine,options] of [
  ["Chromium",chromium,{channel:"chromium",args:["--disable-gpu"]}],
  ["WebKit",webkit,{}]
]) {
  const browser = await engine.launch({headless:true,...options});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"});
    context.setDefaultTimeout(11000);
    await context.addInitScript(() => {
      window.__audio = [];
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      let active;
      Object.defineProperty(window,"speechSynthesis",{value:{
        getVoices:() => [{name:"Voice A",lang:"en-GB",voiceURI:"a",localService:true},{name:"Voice B",lang:"en-US",voiceURI:"b",localService:true}],
        cancel() { if (active) { window.__audio.push("stop"); active = null; } },
        addEventListener() {},
        speak(utterance) {
          window.__audio.push({ text:utterance.text,rate:utterance.rate,voice:utterance.voice?.voiceURI,overlap:Boolean(active) });
          if (window.__fail) { utterance.onerror({error:"voice-unavailable"}); return; }
          active = utterance;
          utterance.onstart?.();
        }
      }});
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror",(e) => errors.push(e.message));
    assert.equal((await page.goto(origin)).status(),200);
    const capture = name === "WebKit" ? shot : async () => {};
    await button(page,"Je suis prêt à commencer").tap();
    await button(page,"Réglages").tap();
    assert.equal(await page.locator("#app-version").innerText(),version);
    assert.equal(await page.getByRole("button",{name:/effacer|réinitialiser|supprimer la progression/i}).count(),0);
    await page.locator("#voice").selectOption("b");
    await button(page,"Accueil").tap();
    await page.getByRole("button",{name:/Écoute professionnelle/}).tap();
    await capture(page,"01-parcours");
    for (const level of ["discover","fr","en","units","free-fr","free-en","respond","relay"]) {
      await page.locator('[data-practice="' + level + '"]').tap();
      await expectStage(page);
      await button(page,"Missions").tap();
      await page.getByRole("button",{name:/Écoute professionnelle/}).tap();
    }
    await choose(page,"comms","C4-ATC-01");
    await expectStage(page);
    assert.equal(await page.getByText("Rescue One, the aircraft is stationary", {exact:false}).count(),0);
    await viewport(page,name + " ATC");
    await capture(page,"02-atc");
    await button(page,"Écouter").tap();
    await button(page,"Réécouter").tap();
    await button(page,"Au ralenti").tap();
    await button(page,"Arrêter").tap();
    let audio = await page.evaluate(() => window.__audio);
    assert.equal(audio.filter((row) => row?.text).at(-1).rate,0.72);
    assert.equal(audio.filter((row) => row?.text).at(-1).voice,"b");
    assert.ok(audio.filter((row) => row?.text).every((row) => !row.overlap));
    await button(page,"Immobilisé sur la voie Bravo, près de l’aérogare.").tap();
    let p = await get(page);
    assert.equal(p.history.at(-1).outcome,"hinted");
    assert.deepEqual([p.history.at(-1).practice.normal,p.history.at(-1).practice.slow],[2,1]);
    await capture(page,"03-rest-it-fr");
    await choose(page,"comms","C4-PNT-01-units");
    await button(page,"Écouter").tap();
    await page.locator('[data-fact="0"]').selectOption("Fumée");
    await page.locator('[data-fact="1"]').selectOption("Cabine");
    await page.locator('[data-fact="2"]').selectOption("Oui");
    await page.locator('[data-fact="3"]').selectOption("152");
    await capture(page,"04-pnt");
    await page.reload();
    assert.equal(await page.locator('[data-fact="1"]').inputValue(),"Cabine");
    await button(page,"Valider les informations").tap();
    assert.match(await page.locator("#feedback-zone").innerText(),/3 \/ 4 repères/);
    assert.equal((await get(page)).history.at(-1).outcome,"partial");
    await capture(page,"05-correction-par-information");

    await choose(page,"comms","C4-PNT-01-relay");
    await button(page,"Écouter").tap();
    assert.equal(await page.locator('[data-fact="4"]').isDisabled(),true);
    await button(page,"Écouter le relais").tap();
    const twoVoices = (await page.evaluate(() => window.__audio)).filter((row) => row?.text).slice(-2);
    assert.deepEqual(twoVoices.map(({voice}) => voice),["b","a"]);
    assert.equal(await page.locator('[data-fact="4"]').isDisabled(),false);
    await page.locator('[data-fact="4"]').selectOption("Près de l’office arrière");
    await capture(page,"15-relais");

    await choose(page,"medical","C4-PATIENT-01-free-fr");
    await button(page,"Écouter").tap();
    await page.locator("#draft").fill("Des vertiges depuis vingt minutes. Cela ne lui était jamais arrivé.");
    await page.reload();
    assert.match(await page.locator("#draft").inputValue(),/vingt minutes/);
    await capture(page,"06-rest-it-libre-fr");
    await button(page,"Comparer ma réponse").tap();
    await page.locator('[data-self="0"]').check();
    await page.locator('[data-self="2"]').check();
    assert.equal((await get(page)).history.at(-1).outcome,"compare");
    await page.reload();
    assert.equal(await page.locator('[data-self="2"]').isChecked(),true);
    await choose(page,"comms","C4-ATC-04-free-en");
    await button(page,"Écouter").tap();
    await page.locator("#draft").fill("Hold position.");
    await capture(page,"07-rest-it-libre-en");
    await button(page,"Comparer ma réponse").tap();
    assert.equal((await get(page)).history.at(-1).outcome,"autonomous");

    await choose(page,"medical","C4-LOC-01");
    await button(page,"Écouter").tap();
    await button(page,"Which arm hurts, and where exactly?").tap();
    await button(page,"Transcription").tap();
    assert.match(await page.locator(".transmissions").innerText(),/just above the elbow/);
    await capture(page,"08-dialogue-anatomique");
    const beforeDiagram = await get(page);
    await page.locator('[data-zone="l-upper-arm"]').tap();
    const unvalidated = await get(page);
    assert.equal(unvalidated.active.visualTarget,"l-upper-arm");
    assert.equal(unvalidated.history.length,beforeDiagram.history.length);
    assert.equal(unvalidated.xp,beforeDiagram.xp);
    await page.reload();
    assert.equal(await page.locator('[data-zone="l-upper-arm"]').getAttribute("aria-pressed"),"true");
    await button(page,"Valider").tap();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite après explication/);

    await choose(page,"medical","C4-BODY-4-1");
    await capture(page,"09-reperes-visage");
    await choose(page,"medical","C4-MAP-01");
    await button(page,"Écouter").tap();
    await viewport(page,name + " planche de face");
    await page.locator('[data-fact="0"]').selectOption("pain");
    await page.locator('[data-map-label="0"]').tap();
    await page.locator('[data-zone="r-knee"]').tap();
    await page.locator('[data-fact="1"]').selectOption("burn");
    await drag(page,'[data-map-drag="1"]','[data-zone="r-hand"]',"touch");
    assert.equal((await get(page)).active.practice.placed[1],"r-hand");
    await page.locator('[data-map-clear="1"]').tap();
    assert.equal((await get(page)).active.practice.placed[1],undefined);
    await drag(page,'[data-map-drag="1"]','[data-zone="r-hand"]',"mouse");
    assert.equal((await get(page)).active.practice.placed[1],"r-hand");
    await capture(page,"10-associations-face");
    await page.reload();
    p = await get(page);
    assert.deepEqual(p.active.practice.placed,{"0":"r-knee","1":"r-hand"});
    await button(page,"Vérifier mes associations").tap();
    assert.match(await page.locator("#feedback-zone").innerText(),/6 \/ 8 repères/);
    assert.match(await page.locator("#feedback-zone").innerText(),/Gauche du patient/);
    await page.getByText("Voir le schéma corrigé",{exact:true}).tap();
    assert.equal(await page.locator(".map-legend").isVisible(),true);
    await capture(page,"11-correction-lateralite");

    await choose(page,"medical","C4-MAP-11");
    await button(page,"Afficher la transcription").tap();
    await viewport(page,name + " planche de dos");
    await capture(page,"12-dos");
    await choose(page,"medical","C4-MAP-04");
    await page.evaluate(() => { window.__fail = true; });
    await button(page,"Écouter").tap();
    assert.match(await page.locator(".practice-audio").innerText(),/voix n’est pas disponible/);
    await button(page,"Afficher la transcription").tap();
    await page.locator('[data-fact="0"]').selectOption("pain");
    await page.locator('[data-map-label="0"]').tap();
    await button(page,"Localisation non précisée").tap();
    await page.locator('[data-fact="1"]').selectOption("dizzy");
    await page.locator('[data-map-label="1"]').tap();
    await button(page,"Symptôme général").tap();
    await button(page,"Vérifier mes associations").tap();
    assert.equal((await get(page)).history.at(-1).practice.rated,false);
    assert.equal((await get(page)).history.at(-1).outcome,"explained");
    await page.evaluate(() => { window.__fail = false; });
    await button(page,"Progression").tap();
    assert.match(await page.locator(".practice-report").innerText(),/Latéralité/);
    await page.waitForFunction(() => !document.getElementById("toast").classList.contains("show"));
    await capture(page,"13-progression");
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await page.reload({waitUntil:"domcontentloaded"});
    await choose(page,"medical","C4-MAP-24");
    await button(page,"Afficher la transcription").tap();
    assert.match(await page.locator(".practice-audio").innerText(),/the palm/);
    const word = page.locator(".practice-audio [lang=en]").first();
    const point = await word.boundingBox();
    await page.mouse.move(point.x + 14,point.y + 10);
    await page.mouse.down();
    await page.locator("#pronunciation").waitFor();
    await page.mouse.up();
    await capture(page,"14-prononciation-main");
    assert.deepEqual(errors,[]);
    console.log(name + " : huit niveaux, neuf largeurs, restitution FR/EN, voix, unités, gestes, reprise et PWA hors ligne.");
  } finally { await browser.close(); }
}
