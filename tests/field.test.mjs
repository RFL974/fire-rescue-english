import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const browser = vm.createContext({ window:{} });
for (const name of ["missions","pedagogy","variations","field-content","boards","expanded-bank","glossary","listening-content","body-content","language","review-content","learning","progress","diagram-art","diagrams","immersive","field-practice","pronunciation"]) {
  vm.runInContext(await readFile(new URL("../" + name + ".js",import.meta.url),"utf8"),browser);
}
const { FRE_CONTENT:c,FRE_LEARNING:l,FRE_VARIATIONS:v,FRE_FIELD:f,FRE_BOARDS:b,FRE_PROGRESS:p,FRE_IMMERSIVE:i,FRE_PRONUNCIATION:pron } = browser.window;
const { FRE_LISTENING:listening,FRE_BODY:body,FRE_PRACTICE:practice } = browser.window;
const plain = (value) => JSON.parse(JSON.stringify(value));

test("les volumes, les familles et les épisodes sont calculés sur la banque livrée", () => {
  assert.ok(c.original.length >= 500);
  assert.ok(v.length >= 1000);
  assert.ok(c.lexicon.length >= 300);
  assert.equal(l.bank.size,l.all.length);
  assert.equal(l.all.length,c.original.length + v.length);
  assert.equal(new Set(c.lexicon.map(({en}) => en.toLowerCase())).size,c.lexicon.length);
  assert.equal(new Set(l.all.map((x) => [x.prompt,x.answer,x.situation,x.audio,x.brief?.mode,x.visual?.boardId].join("|").toLowerCase())).size,l.all.length);
  assert.equal(new Set(l.all.map(({type}) => type)).size,16);
  const skills = new Set(c.concepts.map(({id}) => id));
  for (const q of l.all) {
    assert.ok(skills.has(q.concept),q.id);
    assert.ok(q.explanation && q.prompt && q.answer && q.situation,q.id);
    assert.equal(l.evaluate(q,q.answer,null),"autonomous",q.id);
    if (q.choices.length && q.type !== "build") {
      assert.equal(q.choices.filter((choice) => l.evaluate(q,choice,null) === "autonomous").length,1,q.id);
    }
  }
  for (const [family,items] of Map.groupBy(v.filter((item) => !item.brief && !item.placement),(q) => q.family)) {
    assert.ok(new Set(items.map((q) => q.answer)).size >= 3,family);
    assert.ok(new Set(items.map((q) => q.type)).size >= 2,family);
  }
  for (const episode of c.episodes) {
    assert.equal(new Set(episode.ids).size,10,episode.id);
    assert.ok(episode.ids.every((id) => l.bank.get(id)?.universe === episode.universe),episode.id);
  }
});

test("les séquences radio et patient ont des relances, un retour et des faits stables", () => {
  const patient = f.cases.filter((q) => q.channel === "patient");
  assert.ok(patient.length >= 40);
  assert.ok(f.cases.length - patient.length >= 30);
  for (const q of f.cases) {
    const dialog = q.conversation;
    assert.equal(new Set(dialog.initialChoices).size,3,q.id);
    assert.ok(dialog.initialChoices.includes(dialog.ask),q.id);
    assert.ok(dialog.first && dialog.reply && dialog.finalPrompt && dialog.first !== dialog.reply,q.id);
    assert.equal(i.message(q,0),dialog.first);
    assert.equal(i.message(q,1),dialog.first);
    assert.equal(i.message(q,2),dialog.reply);
    assert.equal(l.evaluate(q,q.answer,"explanation"),"explained",q.id);
  }
  const positions = f.cases.filter((q) => q.channel === "atc");
  assert.ok(positions.some((q) => q.answer === "Traffic information only"));
  assert.equal(i.radioAudio("Five zero nine."),"fife zero niner.");
});

test("les planches ont des repères valides et des côtés référencés selon le point de vue", () => {
  assert.equal(Object.keys(b.boards).length,22);
  assert.equal(b.aircraftTypes.length,7);
  for (const [id,board] of Object.entries(b.boards)) {
    assert.match(board.image,/<(?:path|g|circle|rect)\b/,id);
    assert.ok(board.zones.every(([,en,fr,x,y]) => en && fr && x > 0 && x < 320 && y > 0 && y < 332),id);
  }
  for (const q of b.visuals) {
    const board = b.boards[q.visual.boardId];
    assert.equal(new Set(q.visual.keys).size,4,q.id);
    for (const [index,key] of q.visual.keys.entries()) {
      const zone = board.zones.find(([id]) => id === key);
      assert.equal(zone[1],q.choices[index],q.id);
      assert.ok(zone[3] >= 22 && zone[3] <= 298 && zone[4] >= 22 && zone[4] <= 310,q.id);
    }
    assert.equal(board.zones.find(([id]) => id === q.visual.answerKey)[1],q.answer,q.id);
  }
  assert.ok(b.boards.front.zones.find(([id]) => id === "r-shoulder")[3] < 160);
  assert.ok(b.boards.back.zones.find(([id]) => id === "r-elbow")[3] > 160);
});

test("migration v3 vers v6, reprise des branches et repères, XP sans doublon", () => {
  const data = p.fresh();
  data.version = 3;
  data.xp = 220;
  data.prefs.welcomed = true;
  data.diagnostic.done = true;
  data.concepts.be.status = "mastered";
  data.distinctions.durable = "2026-12-03";
  data.resumeOnLaunch = "mission";
  const ids = [...c.episodes.find(({id}) => id === "ATC-atelier").ids];
  data.active = { kind:"episode",title:"Atelier",ids,index:0,answers:[],exchange:2,openingOrder:[2,0,1],branch:"Say again your call sign.",draft:"Tower",order:[2,1,0] };
  const restored = p.parseBackup(JSON.stringify(data));
  assert.equal(restored.version,6);
  assert.equal(restored.diagnostic.done,true);
  assert.equal(restored.diagnostic.legacyDone,false);
  assert.equal(restored.concepts.be.status,"mastered");
  assert.equal(restored.concepts.be.legacy,false);
  assert.equal(restored.xp,220);
  assert.equal(restored.active.exchange,2);
  assert.equal(restored.active.draft,"Tower");
  assert.equal(restored.active.branch,"Say again your call sign.");
  assert.deepEqual(plain(restored.active.openingOrder),[2,0,1]);
  const lesson = l.bank.get(ids[0]);
  p.record(restored,restored.active,lesson.answer);
  p.record(restored,restored.active,lesson.answer);
  assert.equal(restored.xp,240);
  assert.equal(restored.completed[lesson.id].attempts,1);
  assert.equal(restored.distinctions.durable,"2026-12-03");
  data.active = { kind:"episode",title:"Planche",ids:[...c.episodes.find(({id}) => id === "VIS-corps").ids],index:0,answers:[],
    visualTarget:"r-shoulder",labelArmed:true,order:[2,1,3,0] };
  const board = p.parseBackup(JSON.stringify(data)).active;
  assert.equal(board.visualTarget,"r-shoulder");
  assert.equal(board.labelArmed,true);
});

test("changer de mission préserve tous les checkpoints, y compris ceux créés en 3.0.0", () => {
  const data = p.fresh();
  data.version = 3;
  delete data.parked;
  const handover = c.episodes.find(({id}) => id === "handover");
  const radio = c.episodes.find(({id}) => id === "ATC-atelier");
  data.active = { kind:"episode",title:handover.title,ids:[...handover.ids],index:0,answers:[],aid:"hint" };
  p.record(data,data.active,l.bank.get(handover.ids[0]).answer);
  const restored = p.parseBackup(JSON.stringify(data));
  const original = restored.active;
  assert.equal(p.missionKey(original),"episode:handover");
  const next = { kind:"episode",episodeId:radio.id,title:radio.title,ids:[...radio.ids],index:0,answers:[],draft:"Tower" };
  p.activateMission(restored,next);
  assert.equal(restored.active,next);
  assert.equal(restored.parked[0],original);
  p.activateMission(restored,original);
  assert.equal(restored.parked[0],next);
  p.activateMission(restored,original);
  assert.equal(restored.parked.length,1);
  const backup = p.parseBackup(JSON.stringify({ application:"Fire Rescue English",progress:restored }));
  assert.equal(backup.parked[0].draft,"Tower");
  assert.equal(p.parseBackup(JSON.stringify({ ...restored,version:3 })).parked[0].draft,"Tower");
  assert.equal(backup.active.aid,"hint");
  assert.equal(backup.active.result.outcome,"hinted");
  p.record(backup,backup.active,l.bank.get(handover.ids[0]).answer);
  assert.equal(backup.xp,data.xp);
  assert.equal(backup.completed[handover.ids[0]].attempts,1);
  assert.equal(backup.history.length,1);
});

test("l’appui se rapporte au mot sous le doigt, avec contractions et nombres", () => {
  const phrase = { textContent:"I’ll bring two radios to stand 12-B." };
  const node = { nodeType:3,textContent:phrase.textContent,parentElement:{closest:() => phrase} };
  const root = { contains:(item) => item === phrase };
  assert.equal(pron.tokenAt({ caretPositionFromPoint:() => ({offsetNode:node,offset:2}) },0,0,root).word,"I’ll");
  assert.equal(pron.tokenAt({ caretRangeFromPoint:() => ({startContainer:node,startOffset:31}) },0,0,root).word,"12-B");
  assert.equal(pron.tokenAt({ caretRangeFromPoint:() => ({startContainer:node,startOffset:16}) },0,0,{contains:() => false}),null);
});

test("le parcours s’adapte à un grand catalogue sans recycler la même famille", () => {
  const progress = p.fresh();
  const next = l.select(progress,10,{random:() => 0.41});
  assert.equal(next.length,10);
  assert.equal(new Set(next.map(({family}) => family)).size,10);
  assert.ok(next.every((q) => q.type !== "conversation" || q.difficulty < 3));
  for (const q of next) progress.presented.push(q.id);
  assert.ok(l.select(progress,10,{random:() => 0.41}).every((q) => !progress.presented.includes(q.id)));
});

test("les cinq photos optimisées restent sous 650 Kio au total", async () => {
  const sizes = await Promise.all(["airport","comms","intervention","medical","station"].map((id) =>
    stat(new URL("../assets/field-" + id + ".jpg",import.meta.url))));
  assert.ok(sizes.reduce((sum,file) => sum + file.size,0) < 650 * 1024);
});

test("les nouvelles banques ont des faits distincts, des zones vérifiables et des parcours de dix étapes", () => {
  const originalMessages = [...listening.items,...body.mapQuestions,...body.exchanges];
  assert.equal(new Set(originalMessages.map(({audio}) => audio.toLowerCase().replace(/[^a-z0-9 ]/g,"").trim())).size,originalMessages.length);
  assert.ok(originalMessages.length >= 190);
  assert.equal(body.views.length,15);
  assert.ok(body.terms.length >= 80);
  assert.ok(body.symptoms.length >= 60);
  for (const q of listening.items) {
    assert.ok(q.units.length && q.units.every((unit) => unit.options.length === 3 && new Set(unit.options).size === 3 && unit.options.includes(unit.answer)),q.id);
  }
  for (const q of body.mapQuestions) {
    const available = practice.targets(q);
    for (const key of q.placement.keys) {
      const zone = b.boards[q.placement.board].zones.find(([id]) => id === key);
      assert.ok(zone && zone[3] >= 22 && zone[3] <= 298 && zone[4] >= 22 && zone[4] <= 310,q.id + " " + key);
    }
    for (const target of q.placement.targets) {
      assert.ok(available.includes(target.zone),q.id);
      assert.ok(target.options.includes(target.symptom) && new Set(target.options).size === target.options.length,q.id);
      assert.ok(target.options.every((choice) => body.labels[choice]),q.id);
    }
  }
  for (const [mode] of listening.levels) {
    const selected = l.select(p.fresh(),10,{focus:(item) => item.brief?.mode === mode,random:() => .41});
    assert.equal(selected.length,10,mode);
    assert.equal(new Set(selected.map(({family}) => family)).size,10,mode);
  }
});

test("les faits partiels et la latéralité alimentent des révisions indépendantes", () => {
  const data = p.fresh();
  const q = l.bank.get("C4-PNT-01-units");
  const session = { kind:"episode",ids:[q.id],index:0,answers:[],panels:[],
    practice:{ ...practice.initial(),heard:1,selected:{0:"Fumée",1:"Cabine",2:"Oui",3:"152"} } };
  p.record(data,session,"association");
  assert.equal(session.result.outcome,"partial");
  assert.deepEqual(plain(data.history[0].practice.facts.map(({pass}) => pass)),[true,true,false,true]);
  assert.equal(data.concepts["brief-negative"].status,"review");
  assert.equal(data.history[0].signal,"negative");
  assert.equal(data.concepts["brief-place"].correct,1);
  assert.equal(p.parseBackup(JSON.stringify(data)).concepts["brief-place"].evidence[0].id,q.id);
  assert.ok(l.select(data,10,{reviewOnly:true}).some((q) => q.brief?.units.some(({concept}) => concept === "brief-negative")));
  const bodyItem = l.bank.get("C4-MAP-01");
  session.practice = { ...practice.initial(),heard:1,selected:{0:"pain",1:"burn"},placed:{0:"r-knee",1:"r-hand"} };
  const map = practice.assess(bodyItem,session,"association",l);
  assert.equal(map.outcome,"partial");
  assert.equal(map.facts.filter(({pass}) => pass).length,6);
  assert.equal(map.facts[1].pass,true);
  assert.equal(map.facts[2].pass,false);
});

test("écoute autonome, répétition, voix indisponible et restitution libre ont des résultats distincts", () => {
  const q = l.bank.get("C4-ATC-01");
  const session = { panels:[],practice:{ ...practice.initial(),heard:1 } };
  assert.equal(practice.assess(q,session,q.answer,l).outcome,"autonomous");
  session.practice.heard = 2;
  assert.equal(practice.assess(q,session,q.answer,l).outcome,"hinted");
  session.practice = { ...practice.initial(),failed:true };
  assert.equal(practice.assess(q,session,null,l).outcome,"compare");
  session.panels = ["transcript"];
  const fallback = practice.assess(q,session,q.answer,l);
  assert.equal(fallback.outcome,"explained");
  assert.equal(fallback.history.rated,false);
  session.panels = [];
  session.practice = { ...practice.initial(),heard:1 };
  const french = l.bank.get("C4-PATIENT-01-free-fr");
  assert.equal(practice.assess(french,session,french.answer,l).outcome,"compare");
  assert.equal(practice.assess(l.bank.get("C4-ATC-04-free-en"),session,"Hold position.",l).outcome,"autonomous");
  assert.equal(practice.assess(l.bank.get("C4-ATC-04-free-en"),session,"I will wait here.",l).outcome,"compare");
});

test("le format 6 préserve le format 4 et les brouillons, associations et résultats détaillés", () => {
  const data = p.fresh();
  data.version = 4;
  const q = l.bank.get("C4-MAP-04");
  const baseIds = [...c.episodes.find(({id}) => id === "handover").ids].slice(0,9);
  data.diagnostic.done = true;
  data.prefs.welcomed = true;
  data.xp = 220;
  data.active = { kind:"episode",episodeId:"recette",title:"Recette",ids:[q.id,...baseIds],index:0,answers:[],panels:["transcript"],
    practice:{ ...practice.initial(),failed:true,selected:{0:"pain",1:"dizzy"},placed:{0:"unspecified",1:"general"},armed:1 } };
  const migrated = p.parseBackup(JSON.stringify(data));
  assert.equal(migrated.version,6);
  assert.equal(migrated.xp,220);
  assert.equal(migrated.diagnostic.done,true);
  assert.equal(migrated.active.practice.placed["1"],"general");
  assert.equal(migrated.active.practice.armed,1);
  p.record(migrated,migrated.active,"association");
  const restored = p.parseBackup(JSON.stringify({application:"Fire Rescue English",progress:migrated}));
  assert.equal(restored.active.result.outcome,"explained");
  assert.equal(restored.history.at(-1).practice.facts.length,6);
  const before = restored.xp;
  p.record(restored,restored.active,"association");
  assert.equal(restored.xp,before);
});
