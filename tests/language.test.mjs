import assert from "node:assert/strict";
import test from "node:test";
import { runtime } from "../scripts/pedagogy-data.mjs";
import { corpus } from "./language-corpus.mjs";

const { FRE_LANGUAGE:language,FRE_LEARNING:learn,FRE_PROGRESS:model,FRE_REVIEW:review } = runtime;

for (const [id,cases] of Object.entries(corpus)) {
  test("interprétation · " + id + " · " + cases.length + " réponses",() => {
    const item = learn.bank.get(id);
    assert.ok(item,id);
    for (const [answer,category,code] of cases) {
      const actual = language.interpret(item,answer);
      assert.equal(actual.category,category,JSON.stringify({answer,actual}));
      if (code) assert.equal(actual.code,code,JSON.stringify({answer,actual}));
    }
  });
}

test("le badge filtre la consigne de dictée, accepte les deux réponses conversationnelles et conserve la preuve séparée",() => {
  const item = learn.bank.get("F3-airport-044-C");
  assert.equal(item.prompt,"Écris exactement ce que tu entends.");
  assert.equal(item.audio,"Excuse me, is this badge yours?");
  assert.match(item.explanation,/Your badge.*Yours.*My badge.*Mine/);
  const progress = model.fresh();
  const session = {kind:"daily",ids:[item.id],index:0,answers:[],panels:[],audioStatus:{heard:true}};
  model.record(progress,session,"no it’s not mine");
  assert.equal(session.result.outcome,"compare");
  assert.equal(progress.history[0].interpretation.meaning,"audio");
  assert.equal(progress.history[0].interpretation.conversation,true);
  assert.equal(progress.concepts.listening.wrong,0);
  assert.equal(progress.concepts.listening.correct,0);
  assert.ok(review.remediation("possessive"));
});

test("les quantités préservent les rangs, séparateurs et unités",() => {
  for (const [value,expected] of [
    ["cent cinquante-deux",152],["one hundred and fifty-two",152],["cent vingt-cinq",125],
    ["trois mille deux cents",3200],["quatre-vingt-dix-huit",98],["soixante et onze",71],
    ["3 200",3200],["1.52",null],["3,2",null],["3.200",null],["15 or 2",null]
  ]) assert.equal(language.quantity(value),expected,value);
});

test("les faits partiels ne déclassent pas ceux qui ont été compris",() => {
  const q = learn.bank.get("C4-PNT-01-free-fr");
  const result = language.interpret(q,"Fumée en cabine et 152 personnes à bord.");
  assert.equal(result.category,"partial");
  assert.deepEqual(Array.from(result.facts.map(({status}) => status)),["match","match","missing","match"]);
  const side = language.interpret(learn.bank.get("F5-SHOULDER"),"Douleur à l’épaule droite.");
  assert.deepEqual(Array.from(side.facts.map(({pass}) => pass)),[true,true,false]);
});

test("la reprise remplace les variantes retirées, garde la saisie et ne réévalue pas le passé",() => {
  const before = model.fresh();
  before.version = 5;
  const id = "F3-airport-044-Q";
  const ids = [id,...learn.select(before,9,{exclude:[id]}).map(({id}) => id)];
  before.xp = 220;
  before.diagnostic.done = true;
  before.history = [{id,outcome:"autonomous",day:"2026-12-05",signal:null}];
  before.concepts.possessive.evidence = [{id:"F3-airport-044-C",day:"2026-12-05"}];
  before.active = {kind:"daily",title:"Mission du jour",ids,index:0,answers:[],draft:"Is it mine?"};
  before.resumeOnLaunch = "mission";
  const after = model.parseBackup(JSON.stringify(before));
  assert.equal(after.xp,220);
  assert.equal(after.version,6);
  assert.equal(after.diagnostic.done,true);
  assert.equal(after.active.index,0);
  assert.equal(after.active.ids.length,10);
  assert.notEqual(after.active.ids[0],id);
  assert.equal(after.active.recovered.draft,"Is it mine?");
  assert.equal(after.history[0].id,id);
  assert.equal(after.history[0].outcome,"autonomous");
  assert.equal(after.history[0].interpretation,undefined);
  assert.equal(after.concepts.possessive.evidence[0].id,"F3-airport-044-C");
  assert.ok(learn.select(after,50).every((item) => !item.retired));
});

test("une mission quotidienne réutilise une difficulté répétée dans un autre contexte, une seule fois",() => {
  const progress = model.fresh();
  const id = "F5-DID-EQUIP";
  const ids = [id,...learn.select(progress,9,{exclude:[id]}).map(({id}) => id)];
  progress.history.push({id:"N04",outcome:"incorrect",signal:"verb"});
  const session = {kind:"daily",title:"Mission du jour",ids,index:0,answers:[]};
  model.record(progress,session,"Did you checked the equipment?");
  const before = [...ids];
  learn.reviseMission(progress,session,"verb");
  assert.equal(session.ids.length,10);
  assert.deepEqual(session.ids.slice(0,2),before.slice(0,2));
  assert.equal(session.followup.position,2);
  assert.equal(learn.bank.get(session.followup.id).concept,"did");
  assert.equal(new Set(session.ids).size,10);
  const revised = [...session.ids];
  learn.reviseMission(progress,session,"verb");
  assert.deepEqual(session.ids,revised);
});
