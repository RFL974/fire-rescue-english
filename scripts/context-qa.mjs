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
const button = (page,name) => page.getByRole("button",{name,exact:true});
const data = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)),key);

async function open(page,id) {
  await page.evaluate(({key,id}) => {
    const data = JSON.parse(localStorage.getItem(key));
    const { FRE_LEARNING:learn,FRE_PROGRESS:progress,FRE_PRACTICE:practice } = window;
    const item = learn.bank.get(id);
    const ids = [id,...learn.select(data,9,{exclude:[id]}).map(({id}) => id)];
    progress.activateMission(data,{kind:"episode",episodeId:"qa-"+id,title:"Situation de recette",ids,index:0,answers:[],
      startedAt:new Date().toISOString(),practice:practice.initial(),seconds:0,audioStatus:{heard:false,failed:false}});
    data.resumeOnLaunch = "mission";
    localStorage.setItem(key,JSON.stringify(data));
  },{key,id});
  await page.reload({waitUntil:"domcontentloaded"});
  assert.match(await page.locator(".mission-meta").innerText(),/1\/10/);
}
async function submit(page,text,metrics,profile = "mobile",name = "Valider ma réponse") {
  await page.locator("#draft").fill(text);
  const measured = await page.evaluate((name) => {
    const control = [...document.querySelectorAll("#answer-form button")].find((item) => item.textContent === name);
    const before = performance.now();
    control.click();
    const dom = performance.now()-before;
    if (!document.querySelector("#feedback-zone [data-action=next]")) throw new Error("Correction absente après validation");
    return new Promise((resolve) => requestAnimationFrame(() => resolve({dom,frame:performance.now()-before})));
  },name);
  metrics.push({profile,...measured});
}
async function capture(page,name) {
  if (!shots) return;
  await page.evaluate((name) => {
    const root = document.querySelector(name === "remediation" ? ".section-mini" : "#feedback-zone .feedback");
    if (!root) return;
    window.scrollBy(0,root.getBoundingClientRect().top-98);
  },name);
  await page.screenshot({path:resolve(shots,"chantier-5-"+name+".png"),animations:"disabled"});
}
async function viewport(page,label) {
  for (const width of widths) {
    await page.setViewportSize({width,height:width < 700 ? 780 : 920});
    const dimensions = await page.evaluate(() => [innerWidth,document.documentElement.scrollWidth,
      [...document.querySelectorAll("#feedback-zone button")].every((control) => control.offsetHeight >= 44)]);
    assert.ok(dimensions[0] >= dimensions[1],label+" "+width);
    assert.ok(dimensions[2],label+" cible trop petite "+width);
  }
  await page.setViewportSize({width:390,height:844});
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
      window.__heard = [];
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      Object.defineProperty(window,"speechSynthesis",{value:{
        getVoices:() => [{name:"QA",lang:"en-GB",voiceURI:"qa",localService:true}],
        cancel() {},addEventListener() {},
        speak(utterance) {
          window.__heard.push(utterance.text);
          if (window.__fail) utterance.onerror({error:"voice-unavailable"});
          else utterance.onstart?.();
        }
      }});
      Object.defineProperty(navigator,"share",{value:async ({text}) => { window.__shared = text; },configurable:true});
    });
    const page = await context.newPage();
    const errors = [];
    const metrics = [];
    page.on("pageerror",(e) => errors.push(e.message));
    assert.equal((await page.goto(origin)).status(),200);
    await button(page,"Je suis prêt à commencer").tap();
    await button(page,"Réglages").tap();
    assert.equal(await page.locator("#app-version").innerText(),version);
    await open(page,"F3-airport-044-C");
    assert.equal(await page.locator("#question").innerText(),"Écris exactement ce que tu entends.");
    await button(page,"Écouter").tap();
    assert.deepEqual(await page.evaluate(() => window.__heard),["Excuse me, is this badge yours?"]);
    await page.locator("#draft").fill("no it’s not mine");
    await page.reload();
    assert.equal(await page.locator("#draft").inputValue(),"no it’s not mine");
    await submit(page,"no it’s not mine",metrics);
    assert.match(await page.locator("#feedback-zone").innerText(),/question.*répondu naturellement/s);
    const first = await data(page);
    assert.equal(first.active.result.interpretation.category,"off_task");
    assert.equal(first.active.result.interpretation.meaning,"audio");
    assert.equal(first.concepts.listening.wrong,0);
    if (name === "WebKit") await capture(page,"badge-hors-consigne");
    await viewport(page,name+" dictée");
    await page.getByText("Essayer un exemple court",{exact:true}).tap();
    if (name === "WebKit") await capture(page,"remediation");
    await button(page,"yours").tap();
    assert.match(await page.locator(".section-mini").innerText(),/Repère réutilisé/);
    await page.reload();
    assert.equal((await data(page)).xp,first.xp);
    assert.equal((await data(page)).active.result.interpretation.remediation,"success");

    await open(page,"F5-DID-EQUIP");
    await submit(page,"Did you checked the equipment?",metrics);
    assert.equal(await page.locator(".contextual-feedback mark").count(),2);
    assert.match(await page.locator("#feedback-zone").innerText(),/DID porte déjà le passé/);
    if (name === "WebKit") await capture(page,"did-double-passe");
    await viewport(page,name+" grammaire");

    await open(page,"F5-SHOULDER");
    await submit(page,"Douleur à l’épaule droite.",metrics);
    assert.match(await page.locator(".contextual-feedback").innerText(),/Gauche du patient/);
    assert.equal(await page.locator(".fact-results").getByText("Retrouvé",{exact:true}).count(),2);
    if (name === "WebKit") await capture(page,"lateralite");

    await open(page,"C4-PNT-01-free-fr");
    await button(page,"Écouter").tap();
    await submit(page,"Il y a de la fumée en cabine et 152 personnes à bord.",metrics,"mobile","Comparer ma réponse");
    assert.match(await page.locator("#feedback-zone").innerText(),/3 \/ 4 repères/);
    assert.match(await page.locator("#feedback-zone").innerText(),/Non restitué/);
    if (name === "WebKit") await capture(page,"restitution-partielle");
    await button(page,"Progression").tap();
    await button(page,"Partager mon bilan").tap();
    assert.doesNotMatch(await page.evaluate(() => window.__shared),/no it’s not mine/);
    await page.locator("#share-examples").check();
    await button(page,"Partager mon bilan").tap();
    assert.match(await page.evaluate(() => window.__shared),/no it’s not mine/);

    await open(page,"F5-FUEL-UNKNOWN");
    await button(page,"Écouter").tap();
    await submit(page,"L’hôtesse dit qu’on verra demain.",metrics,"mobile","Comparer ma réponse");
    assert.equal((await data(page)).active.result.outcome,"compare");
    assert.ok(await page.locator("[data-self]").count());
    if (name === "WebKit") await capture(page,"clarification");

    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await open(page,"F3-airport-044-C");
    await page.evaluate(() => { window.__fail = true; });
    await button(page,"Écouter").tap();
    await submit(page,"mots difficiles à vérifier",metrics,"mobile-hors-ligne");
    assert.equal((await data(page)).active.result.interpretation.category,"technical");
    assert.match(await page.locator("#feedback-zone").innerText(),/ne mesure pas ton écoute/);
    assert.deepEqual(errors,[]);
    const median = (rows) => [...rows].sort((a,b) => a-b)[Math.floor(rows.length/2)];
    console.log(JSON.stringify({name,exerciseSamples:metrics.length,device:"390×844, simulation tactile sur ordinateur",
      maximumDomMs:Math.round(Math.max(...metrics.map(({dom}) => dom))*10)/10,
      medianFrameMs:Math.round(median(metrics.map(({frame}) => frame))*10)/10,
      maximumFrameMs:Math.round(Math.max(...metrics.map(({frame}) => frame))*10)/10,widths}));
  } finally { await browser.close(); }
}
