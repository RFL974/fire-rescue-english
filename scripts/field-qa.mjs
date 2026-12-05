import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = process.env.FRE_PLAYWRIGHT;
const { chromium,webkit } = await import(modulePath ? pathToFileURL(resolve(modulePath)).href : "playwright");
const origin = process.env.FRE_URL || "http://127.0.0.1:4187/";
const shots = process.env.FRE_SCREENSHOTS;
const key = "fire-rescue-english.progress";
const widths = [320,360,375,390,393,414,430,768,1280];
const btn = (page,name) => page.getByRole("button",{name,exact:true});
const data = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)),key);
const noOverflow = async (page,label) => {
  const geometry = await page.evaluate(() => [document.documentElement.scrollWidth,innerWidth]);
  assert.ok(geometry[0] <= geometry[1],label + ": " + geometry.join("/"));
};
async function shot(page,name) {
  if (!shots) return;
  await page.screenshot({path:resolve(shots,"v3-" + name + ".png"),animations:"disabled",fullPage:false});
}
async function launch(page,id) {
  await btn(page,"Missions").click();
  await page.locator('[data-episode="' + id + '"]').tap();
  assert.equal(await page.getByRole("heading",{name:"Une mission est en cours"}).count(),0);
  assert.match(await page.locator(".mission-meta").innerText(),/1\/10/);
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
      // Controlled browser voice double. Device pronunciation and voice quality are intentionally out of scope.
      window.__audio = [];
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      Object.defineProperty(window,"speechSynthesis",{value:{
        getVoices:() => [{name:"Test English UK",lang:"en-GB",voiceURI:"test",localService:true}],
        cancel() {},addEventListener() {},
        speak(utterance) { window.__audio.push([utterance.text,utterance.rate]); if (window.__failVoice) utterance.onerror({error:"voice-unavailable"}); else utterance.onstart?.(); }
      }});
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror",(e) => errors.push(e.message));
    assert.equal((await page.goto(origin)).status(),200);
    const put = name === "WebKit" ? shot : async () => {};
    await put(page,"01-contrat");
    await btn(page,"Je suis prêt à commencer").click();
    await put(page,"02-accueil");
    await btn(page,"Missions").click();
    await put(page,"03-univers");
    await page.locator('[data-world="station"]').tap();
    await page.locator('[data-start="N05"]').tap();
    await page.locator("#draft").fill("We don’t have");
    await page.locator("#draft").blur();
    const first = (await data(page)).active;
    assert.equal((await data(page)).xp,0);
    await launch(page,"handover");
    assert.equal((await data(page)).active.ids[0],"S01");
    await page.reload();
    assert.equal((await data(page)).active.ids[0],"S01");
    await btn(page,"Accueil").tap();
    await page.getByRole("button",{name:/La caserne · Le matériel manquant/}).tap();
    assert.equal(await page.locator("#draft").inputValue(),"We don’t have");
    assert.equal((await data(page)).active.startedAt,first.startedAt);
    assert.equal((await data(page)).xp,0);
    await launch(page,"handover");
    await put(page,"04-mission");
    const english = page.locator('button[data-answer="am"] [lang="en"]');
    const point = await english.boundingBox();
    await page.mouse.move(point.x + point.width / 2,point.y + point.height / 2);
    await page.mouse.down();
    await page.locator("#pronunciation").waitFor();
    await page.mouse.up();
    assert.equal(await page.locator("[data-sound-word]").innerText(),"am");
    assert.equal(await page.locator("[data-sound-definition]").isVisible(),false);
    assert.equal((await data(page)).active.result,null);
    assert.equal((await page.evaluate(() => window.__audio)).at(-1)[0],"am");
    await put(page,"05-prononciation");
    await btn(page,"Écouter la phrase").click();
    await btn(page,"Fermer").click();
    await page.mouse.move(point.x + point.width / 2,point.y + point.height / 2);
    await page.mouse.down();
    await page.mouse.move(point.x + point.width / 2 + 40,point.y + point.height / 2);
    await page.waitForTimeout(600);
    assert.equal(await page.locator("#pronunciation").isVisible(),false);
    await page.mouse.move(point.x + point.width / 2 + 40,point.y + point.height / 2 + 30);
    await page.mouse.up();
    await btn(page,"am").click();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite autonome/);
    await put(page,"06-correction");

    await launch(page,"ATC-atelier");
    for (const width of widths) {
      await page.setViewportSize({width,height:width < 700 ? 720 : 900});
      await noOverflow(page,name + " radio " + width);
    }
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.getByText("Rescue Seven, this is the tower.",{exact:true}).isVisible(),false);
    await btn(page,"Écouter").click();
    await btn(page,"Au ralenti").click();
    assert.deepEqual((await page.evaluate(() => window.__audio)).slice(-2).map((row) => row[1]),[0.95,0.72]);
    await put(page,"07-atc");
    await btn(page,"Standby.").click();
    assert.equal((await data(page)).active.exchange,1);
    assert.match(await page.locator(".transmissions").innerText(),/pas encore assez précise/);
    await page.reload();
    assert.equal((await data(page)).active.exchange,1);
    await btn(page,"Say again your call sign.").click();
    assert.equal((await data(page)).active.exchange,2);
    await btn(page,"Transcription").click();
    assert.match(await page.locator(".transmissions").innerText(),/Tower Training One/);
    await btn(page,"Tower Training One").click();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite après explication/);
    const after = await data(page);
    await page.reload();
    assert.equal((await data(page)).xp,after.xp);
    assert.equal((await data(page)).active.answers.length,1);

    await launch(page,"PNT-atelier");
    await btn(page,"Could you confirm the aircraft type?").click();
    await btn(page,"Transcription").click();
    await put(page,"08-pnt");
    await btn(page,"Airbus A320").click();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite après explication/);

    await launch(page,"PAT-contact");
    await btn(page,"Transcription").click();
    await btn(page,"Hello, I’m a firefighter. I’m here to help you.").click();
    await put(page,"09-patient");
    await page.reload();
    assert.equal((await data(page)).active.exchange,2);
    await btn(page,"They can hear you").click();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite après explication/);

    await launch(page,"VIS-corps");
    await put(page,"10-anatomie");
    const target = page.locator('[data-zone="r-shoulder"]');
    assert.equal(await page.locator("[data-drag-label]").count(),0);
    assert.equal(await btn(page,"Valider").isDisabled(),true);
    assert.equal(await btn(page,"Retirer mon choix").count(),0);
    await btn(page,"Écouter").tap();
    const beforeTap = await data(page);
    await target.tap();
    assert.equal((await data(page)).active.visualTarget,"r-shoulder");
    assert.equal((await data(page)).xp,beforeTap.xp);
    assert.equal((await data(page)).history.length,beforeTap.history.length);
    await page.reload();
    assert.equal(await target.getAttribute("aria-pressed"),"true");
    await btn(page,"Retirer mon choix").tap();
    assert.equal((await data(page)).active.visualTarget,"");
    await target.tap();
    await btn(page,"Valider").tap();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite autonome/);
    await launch(page,"VIS-avion");
    await put(page,"12-aeronef");
    const touchTarget = page.locator('[data-zone="l-engine"]');
    assert.equal(await page.locator("[data-drag-label]").count(),0);
    await page.evaluate(() => { window.__failVoice = true; });
    await btn(page,"Écouter").tap();
    assert.match(await page.locator("#interaction").innerText(),/Entraînement avec transcription/);
    await touchTarget.tap();
    await btn(page,"Valider").tap();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite après explication/);
    await page.evaluate(() => { window.__failVoice = false; });
    await btn(page,"Continuer").tap();
    const chip = page.locator("[data-drag-label]");
    assert.equal(await chip.innerText(),"Right wingtip");
    const wingtip = page.locator('[data-zone="r-wingtip"]');
    await page.evaluate(() => {
      const label = document.querySelector("[data-drag-label]");
      window.scrollBy(0,label.getBoundingClientRect().top - 130);
    });
    const from = await chip.boundingBox();
    const to = await wingtip.boundingBox();
    await page.mouse.move(from.x + from.width/2,from.y + from.height/2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width/2,to.y + to.height/2,{steps:8});
    await page.locator(".drag-ghost").waitFor();
    assert.equal((await data(page)).active.visualTarget,"");
    await put(page,"11-deplacement");
    await page.mouse.up();
    assert.equal((await data(page)).active.visualTarget,"r-wingtip");
    await btn(page,"Valider").tap();
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite autonome/);
    await launch(page,"VIS-plan");
    for (const width of widths) {
      await page.setViewportSize({width,height:width < 700 ? 720 : 900});
      await noOverflow(page,name + " plan " + width);
      assert.ok(await page.locator(".diagram-zone").evaluateAll((pins) => pins.every((pin) => pin.offsetWidth >= 44 && pin.offsetHeight >= 44)));
    }
    await page.setViewportSize({width:390,height:844});
    await put(page,"13-aerodrome");
    for (let step=1;step<=10;step+=1) {
      if (await page.locator(".diagram-help summary").count()) await page.locator(".diagram-help summary").click();
      await btn(page,"Je ne sais pas").click();
      await btn(page,step===10 ? "Terminer" : "Continuer").click();
    }
    assert.equal((await data(page)).sessions.at(-1).count,10);
    await put(page,"14-fin");
    await btn(page,"Missions").click();
    await btn(page,"Ouvrir le lexique").click();
    await page.getByText("La caserne",{exact:true}).click();
    await put(page,"15-lexique");
    await btn(page,"Progression").click();
    await page.getByRole("heading",{name:"Entraînement professionnel"}).waitFor();
    await put(page,"16-progression");
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await page.reload({waitUntil:"domcontentloaded"});
    await btn(page,"Missions").click();
    await page.locator('[data-episode="ATC-atelier"]').click();
    assert.match(await page.locator(".radio-deck").innerText(),/SSLIA/);
    assert.match(await page.locator("#feedback-zone").innerText(),/Réussite après explication/);
    assert.equal((await data(page)).history.filter((entry) => entry.id === after.active.ids[0]).length,1);
    assert.deepEqual(errors,[]);
    console.log(name + " : appui long, tour/PNT/patient, bifurcation, reprise, souris, toucher direct, 9 largeurs, voix indisponible et simulations hors ligne.");
  } finally { await browser.close(); }
}
