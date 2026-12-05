import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = process.env.FRE_PLAYWRIGHT;
const { chromium, webkit } = await import(modulePath ? pathToFileURL(resolve(modulePath)).href : "playwright");
const url = process.env.FRE_URL || "http://127.0.0.1:4187/";
const shots = process.env.FRE_SCREENSHOTS;
const widths = [320,360,375,390,393,414,430,768,1280];
const key = "fire-rescue-english.progress";
const acceptWelcome = (page) => page.getByRole("button",{ name:"Je suis prêt à commencer" }).click();
const click = (page,name) => page.getByRole("button",{ name,exact:true }).click();
const headline = (page) => page.locator("main h1").innerText();
const progress = (page) => page.evaluate((storageKey) => JSON.parse(localStorage.getItem(storageKey)), key);
const answerViaUI = async (page, item) => {
  if (item.type === "build") {
    for (const word of item.answer.split(" ")) {
      await page.locator('#word-bank [data-word]:not([aria-disabled="true"])').getByText(word,{ exact:true }).first().click();
    }
    await click(page,"Valider la phrase");
  } else if (item.type === "match") {
    await click(page,item.answer);
    await click(page,"Valider l’association");
  } else if (item.choices.length === 0) {
    await page.getByRole("textbox",{ name:"Ta réponse" }).fill(item.answer);
    await click(page,"Valider ma réponse");
  } else await click(page,item.answer);
};
async function assertViewport(page,label) {
  const state = await page.evaluate(() => ({
    screen:window.innerWidth, document:document.documentElement.scrollWidth,
    nav:[...document.querySelectorAll(".bottom-nav button")].filter((item) => item.offsetParent !== null)
      .map((item) => item.getBoundingClientRect().height)
  }));
  assert.ok(state.document <= state.screen,label + " déborde : " + JSON.stringify(state));
  assert.ok(state.nav.every((height) => height >= 44),label + " taille des boutons de navigation");
}
async function capture(page,name) {
  if (shots) await page.screenshot({path:resolve(shots,name + ".png"),animations:"disabled",fullPage:false});
}
if (shots) await mkdir(shots,{recursive:true});

for (const [name,engine] of [["Chromium",chromium],["WebKit",webkit]]) {
  const browser = await engine.launch(name === "Chromium" ?
    { headless:true,channel:"chromium",args:["--disable-gpu"] } : { headless:true });
  try {
    const context = await browser.newContext({ viewport:{width:390,height:844},hasTouch:true,acceptDownloads:true,reducedMotion:"reduce" });
    context.setDefaultTimeout(9000);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror",(error) => errors.push(error.message));
    const response = await page.goto(url);
    assert.equal(response.status(),200);
    assert.match(await headline(page),/Bienvenue/);
    if (name === "WebKit") await capture(page,"fire-rescue-contrat");
    await acceptWelcome(page);
    for (const width of widths) {
      await page.setViewportSize({width,height:width < 700 ? 720 : 900});
      for (const entry of ["Accueil","Missions","Progression","Réglages"]) {
        await click(page,entry);
        await assertViewport(page,name + " " + width + " " + entry);
      }
    }
    await page.setViewportSize({width:390,height:844});
    await click(page,"Accueil");
    if (name === "WebKit") await capture(page,"fire-rescue-accueil");
    await click(page,"Commencer la prise de service");
    assert.match(await page.locator(".mission-meta").innerText(),/1\/30/);
    for (const width of widths) {
      await page.setViewportSize({width,height:width < 700 ? 720 : 900});
      await assertViewport(page,name + " " + width + " exercice");
    }
    await page.setViewportSize({width:390,height:844});
    if (name === "WebKit") await capture(page,"fire-rescue-exercice");
    await click(page,"Un indice");
    await click(page,"gants");
    await click(page,"Valider l’association");
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite avec indice/);
    await page.reload();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite avec indice/);
    assert.equal((await progress(page)).history.length,1);
    await click(page,"Continuer");
    for (let i = 1; i < 30; i += 1) {
      const current = await page.evaluate((storageKey) => {
        const mission = JSON.parse(localStorage.getItem(storageKey)).diagnostic.checkpoint;
        return window.FRE_LEARNING.bank.get(mission.ids[mission.index]);
      }, key);
      if (current.type === "listen" || current.type === "dictation") await click(page,"Je ne sais pas");
      else await answerViaUI(page,current);
      await click(page,i === 29 ? "Terminer" : "Continuer");
    }
    assert.match(await headline(page),/Première prise de service/);
    assert.equal((await progress(page)).diagnostic.result.length,30);
    assert.equal((await progress(page)).xp,0);
    await click(page,"Missions");
    await page.getByRole("button",{ name:/Relève à la caserne/ }).click();
    assert.match(await page.locator(".mission-meta").innerText(),/1\/10/);
    await click(page,"am");
    await page.reload();
    assert.equal((await progress(page)).xp,20);
    assert.equal((await progress(page)).completed.S01.attempts,1);
    await click(page,"Continuer");
    for (let i = 1; i < 10; i += 1) {
      const current = await page.evaluate((storageKey) => {
        const mission = JSON.parse(localStorage.getItem(storageKey)).active;
        return window.FRE_LEARNING.bank.get(mission.ids[mission.index]);
      }, key);
      if (current.id === "N05") {
        await page.setViewportSize({width:320,height:470});
        await page.getByRole("textbox",{name:"Ta réponse"}).fill("We don't have ");
        await assertViewport(page,name + " formulaire 320");
        await page.close();
        break;
      }
      await answerViaUI(page,current);
      await click(page,"Continuer");
    }
    const restored = await context.newPage();
    restored.on("pageerror",(error) => errors.push(error.message));
    await restored.goto(url);
    assert.equal(await restored.getByRole("textbox",{ name:"Ta réponse" }).inputValue(),"We don't have ");
    await restored.getByRole("textbox",{ name:"Ta réponse" }).fill("We DON’T have a spare battery!");
    await click(restored,"Valider ma réponse");
    assert.match(await restored.locator("#feedback-zone").innerText(),/Réussite autonome/);
    await click(restored,"Continuer");
    for (let i = 8; i <= 10; i += 1) {
      assert.match(await restored.locator(".mission-meta").innerText(),new RegExp(i + "/10"));
      await click(restored,"Je ne sais pas");
      await click(restored,i === 10 ? "Terminer" : "Continuer");
    }
    assert.equal((await progress(restored)).sessions.at(-1).count,10);
    assert.ok((await progress(restored)).distinctions.mission);
    await click(restored,"Progression");
    if (name === "WebKit") await capture(restored,"fire-rescue-progression");
    await click(restored,"Réglages");
    await restored.locator("#weekly-goal").selectOption("5");
    const downloadEvent = restored.waitForEvent("download");
    await click(restored,"Exporter la sauvegarde");
    const download = await downloadEvent;
    assert.match(download.suggestedFilename(),/fire-rescue-english.*\.json$/);
    const before = await progress(restored);
    const declined = restored.waitForEvent("dialog").then((dialog) => dialog.dismiss());
    await restored.locator("#import-file").setInputFiles(await download.path());
    await declined;
    assert.equal((await progress(restored)).xp,before.xp);
    const accepted = restored.waitForEvent("dialog").then((dialog) => dialog.accept());
    await restored.locator("#import-file").setInputFiles(await download.path());
    await accepted;
    await restored.getByText("Progression restaurée.",{exact:true}).waitFor();
    assert.equal((await progress(restored)).xp,before.xp);
    await click(restored,"Missions");
    await restored.locator('[data-episode="handover"]').tap();
    await click(restored,"Réglages");
    const beforeReset = await progress(restored);
    assert.ok(beforeReset.xp > 0 && beforeReset.active);
    const cancelReset = restored.waitForEvent("dialog").then((dialog) => {
      assert.match(dialog.message(),/XP.*historique.*missions.*diagnostic/);
      return dialog.dismiss();
    });
    await click(restored,"Réinitialiser la progression");
    await cancelReset;
    assert.deepEqual(await progress(restored),beforeReset);

    const confirmReset = restored.waitForEvent("dialog").then((dialog) => dialog.accept());
    await click(restored,"Réinitialiser la progression");
    await confirmReset;
    await restored.getByText("Progression réinitialisée.",{exact:true}).waitFor();
    assert.equal(await restored.locator("#xp-value").innerText(),"0");
    await restored.reload();
    const reset = await progress(restored);
    assert.equal(reset.xp,0);
    assert.equal(reset.history.length,0);
    assert.equal(reset.sessions.length,0);
    assert.equal(reset.diagnostic.done,false);
    assert.equal(reset.active,null);
    assert.deepEqual(reset.parked,[]);
    assert.deepEqual(reset.prefs,beforeReset.prefs);
    await click(restored,"Réglages");
    const restoreReset = restored.waitForEvent("dialog").then((dialog) => dialog.accept());
    await restored.locator("#import-file").setInputFiles(await download.path());
    await restoreReset;
    await restored.getByText("Progression restaurée.",{exact:true}).waitFor();
    assert.equal((await progress(restored)).xp,before.xp);
    await restored.evaluate(async () => { await navigator.serviceWorker.ready; });
    await restored.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await restored.reload({waitUntil:"domcontentloaded"});
    assert.match(await headline(restored),/mission après mission/);
    await click(restored,"Lancer ma mission du jour");
    assert.match(await restored.locator(".mission-meta").innerText(),/1\/10/);
    const exerciseHelp = restored.locator(".diagram-help:not([open]) summary");
    if (await exerciseHelp.isVisible()) await exerciseHelp.click();
    await click(restored,"Je ne sais pas");
    assert.match(await restored.locator("#feedback-zone").innerText(),/Tu peux continuer/);
    assert.deepEqual(errors,[]);
    const mechanicsContext = await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"});
    await mechanicsContext.addInitScript(() => Object.defineProperty(window,"speechSynthesis",{value:undefined}));
    const mechanicsPage = await mechanicsContext.newPage();
    await mechanicsPage.goto(url);
    await acceptWelcome(mechanicsPage);
    const scenarios = [
      ["station","N01"],["station","S01"],["station","N02"],["station","N03"],
      ["station","N04"],["station","N07"],["station","N05"],["airport","N12"],
      ["airport","N11"],["medical","N22"],["medical","N20"],["comms","N33"]
    ];
    const seenTypes = new Set();
    for (const [world,id] of scenarios) {
      await click(mechanicsPage,"Missions");
      await mechanicsPage.locator('[data-world="' + world + '"]').click();
      await mechanicsPage.locator('[data-start="' + id + '"]').click();
      assert.equal(await mechanicsPage.getByRole("heading",{name:"Une mission est en cours"}).count(),0);
      const current = await mechanicsPage.evaluate((missionId) => window.FRE_LEARNING.bank.get(missionId),id);
      seenTypes.add(current.type);
      if (["dictation","listen"].includes(current.type)) {
        await click(mechanicsPage,"Écouter au ralenti");
        assert.match(await mechanicsPage.locator("#aid-zone").innerText(),/Entraînement avec transcription/);
      }
      await answerViaUI(mechanicsPage,current);
      assert.match(await mechanicsPage.locator("#feedback-zone").innerText(),
        ["dictation","listen"].includes(current.type) ? /Réussite après explication/ : /Réussite autonome/);
    }
    assert.equal(seenTypes.size,12);
    await mechanicsContext.close();
    console.log(name + " : " + widths.length + " largeurs, 12 mécaniques, diagnostic 30 étapes, mission 10 étapes, reprise, réinitialisation confirmée, import/export et hors ligne");
  } finally { await browser.close(); }
}
