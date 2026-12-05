import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const browser = vm.createContext({ window:{} });
for (const name of ["missions","pedagogy","variations","learning","progress"]) {
  vm.runInContext(await readFile(new URL("../" + name + ".js",import.meta.url),"utf8"),browser);
}
const { FRE_CONTENT:content,FRE_LEARNING:learn,FRE_PROGRESS:model,FRE_VARIATIONS:variants } = browser.window;
const date = (day) => new Date(2026,11,day,12);
const answer = (p,id,value,aid = null,at = date(4)) => {
  const session = { kind:"daily",ids:[id],index:0,aid,answers:[] };
  model.record(p,session,value,at);
  return session;
};
const json = (value) => JSON.parse(JSON.stringify(value));

test("les nouvelles situations, les variations, les compétences, les mots et les épisodes sont cohérents", () => {
  assert.equal(learn.all.length, content.original.length + variants.length);
  assert.equal(learn.bank.size,learn.all.length);
  assert.equal(new Set(learn.all.map((q) => [q.prompt,q.audio,q.answer,q.situation].join("|").toLowerCase())).size, learn.all.length);
  assert.equal(new Set(content.lexicon.map(({en}) => en.toLowerCase())).size, content.lexicon.length);
  assert.equal(new Set(learn.all.map(({type}) => type)).size, 12);
  const concepts = new Set(content.concepts.map(({id}) => id));
  const universes = new Set(content.universes.map(({id}) => id));
  for (const q of learn.all) {
    assert.ok(concepts.has(q.concept) && universes.has(q.universe),q.id);
    assert.ok(q.explanation && q.prompt && q.answer && q.situation,q.id);
    assert.equal(learn.evaluate(q,q.answer,null),"autonomous",q.id);
    if (content.audioTypes.includes(q.type)) assert.ok(q.audio,q.id);
    if (q.type === "build") {
      const bank = [...q.choices];
      for (const word of q.answer.split(" ")) {
        const index = bank.indexOf(word);
        assert.ok(index !== -1,q.id + " " + word);
        bank.splice(index,1);
      }
    } else if (!content.written.includes(q.type)) {
      assert.equal(q.choices.filter((choice) => learn.evaluate(q,choice,null) === "autonomous").length,1,q.id);
      assert.ok(q.choices.length >= 3,q.id);
    }
  }
  for (const episode of content.episodes) {
    assert.equal(new Set(episode.ids).size,10,episode.id);
    assert.ok(episode.ids.every((id) => learn.bank.get(id)?.universe === episode.universe),episode.id);
  }
});

test("les familles de variations changent de temps, d’intention et de mécanique", () => {
  const groups = Map.groupBy(variants,(item) => item.family);
  assert.equal(groups.size,20);
  for (const group of groups.values()) {
    assert.ok(group.length >= 3);
    assert.equal(new Set(group.map((item) => item.type)).size,group.length);
    assert.equal(new Set(group.map((item) => item.concept)).size,group.length);
  }
});

test("diagnostic de 30 étapes, bases communes puis difficulté adaptée aux réponses", () => {
  const easy = Array.from({length:30},(_,i) => learn.diagnosticNext(i,[]));
  const experienced = Array.from({length:30},(_,i) => learn.diagnosticNext(i,Array.from({length:i},() => ({outcome:"autonomous"}))));
  assert.equal(new Set(easy).size,30);
  assert.equal(new Set(experienced).size,30);
  assert.deepEqual(easy.slice(0,5),experienced.slice(0,5));
  assert.ok(experienced.filter((id,i) => id !== easy[i]).length > 8);
  assert.ok(easy.every((id) => learn.bank.has(id)));
  assert.equal(learn.diagnosticNext(30,[]),null);
  for (const path of [easy,experienced]) {
    const coverage = new Set(path.map((id) => learn.bank.get(id).concept));
    for (const id of ["be","have","did","questions","perfect","continuous","past","future","negation","reading","listening","numbers","order","vocabulary"]) assert.ok(coverage.has(id),id);
  }
});

test("contractions, variantes prévues et comparaison neutre en saisie libre", () => {
  assert.equal(learn.evaluate(learn.bank.get("N05"),"We DON’T have a spare battery!",null),"autonomous");
  assert.equal(learn.evaluate(learn.bank.get("N12"),"I'll call you when I get there.","hint"),"hinted");
  assert.equal(learn.evaluate(learn.bank.get("N22"),"Je suis tombée sur les marches.",null),"autonomous");
  assert.equal(learn.evaluate(learn.bank.get("N22"),"J’ai fait une chute sur les marches.",null),"compare");
  assert.equal(learn.evaluate(learn.bank.get("N03"),"check",null),"incorrect");
  assert.equal(learn.evaluate(learn.bank.get("N03"),null,null),"unknown");
});

test("l’aide ne retire aucun XP et le rechargement ne compte pas une réponse deux fois", () => {
  const p = model.fresh();
  answer(p,"S01","is");
  assert.equal(p.xp,10);
  assert.equal(p.concepts.be.status,"review");
  answer(p,"S01","am","explanation");
  assert.equal(p.xp,15);
  assert.equal(p.concepts.be.evidence.length,0);
  const done = answer(p,"S01","am");
  assert.equal(p.xp,20);
  model.record(p,done,"am",date(4));
  assert.equal(p.xp,20);
  assert.equal(p.completed.S01.attempts,3);
});

test("distinctions et maîtrise demandent une preuve de reprise, une production et un rappel différé", () => {
  const p = model.fresh();
  answer(p,"S01","is");
  answer(p,"S01",null);
  answer(p,"S01","am","hint");
  answer(p,"A03","is");
  assert.ok(p.distinctions.breakthrough);
  answer(p,"M01","I am a firefighter");
  assert.ok(p.distinctions.perseverance);
  answer(p,"N29","is");
  assert.equal(p.concepts.be.status,"building");
  assert.equal(p.concepts.be.nextReview,"2026-12-05");
  answer(p,"C01","This is Rescue One",null,date(7));
  assert.equal(p.concepts.be.status,"mastered");
  assert.equal(p.distinctions.durable,"2026-12-07");
  assert.equal(p.concepts.be.nextReview,"2026-12-10");
  answer(p,"A03","are",null,date(8));
  assert.equal(p.concepts.be.status,"review");
  assert.equal(p.concepts.be.nextReview,"2026-12-09");
});

test("la sélection évite les répétitions immédiates, varie et livre des missions de dix", () => {
  const p = model.fresh();
  const random = () => 0.4;
  assert.equal(learn.select(p,10,{reviewOnly:true,random}).length,0);
  const initial = learn.select(p,10,{random});
  assert.equal(initial.length,10);
  assert.equal(new Set(initial.map(({family}) => family)).size,10);
  assert.ok(new Set(initial.map(({universe}) => universe)).size >= 4);
  assert.ok(new Set(initial.map(({type}) => type)).size >= 5);
  for (const q of initial) { answer(p,q.id,q.answer); p.seen.push(q.id); }
  assert.ok(learn.select(p,10,{random}).every((q) => !p.seen.includes(q.id)));
  answer(p,"N03","checking");
  const review = learn.select(p,10,{reviewOnly:true,random});
  assert.equal(review.length,10);
  assert.ok(review.some((q) => q.concept === "agreement"));
  assert.ok(learn.select(p,10,{audio:false,random}).every((q) => !content.audioTypes.includes(q.type)));
  assert.notDeepEqual(json(learn.shuffle([0,1,2],() => 0)),[0,1,2]);
});

test("migration v2, export/import v6, distinction entre acquis antérieurs et preuves nouvelles", () => {
  const earlier = { version:2,xp:220,completed:{ S01:{ attempts:2,correct:true } },concepts:{
    be:{ correct:4,streak:3,status:"mastered",nextReview:"2026-12-10" }
  },trainingDays:["2026-12-03"],diagnostic:{ done:true } };
  const p = model.parseBackup(JSON.stringify({ application:"Fire Rescue English",progress:earlier }));
  assert.equal(p.xp,220);
  assert.equal(p.completed.S01.attempts,2);
  assert.equal(p.concepts.be.status,"mastered");
  assert.equal(p.concepts.be.legacy,true);
  assert.equal(p.concepts.be.evidence.length,0);
  assert.equal(p.concepts.be.nextReview,"2026-12-10");
  assert.equal(p.diagnostic.legacyDone,true);
  assert.deepEqual(json(model.parseBackup(JSON.stringify(p))),json(p));
  assert.throws(() => model.parseBackup(JSON.stringify({ ...earlier, version:999 })));
  assert.throws(() => model.parseBackup(JSON.stringify({ ...earlier, completed:[] })));
});

test("une sauvegarde indisponible ou illisible reste sans écrasement automatique", () => {
  const source = new Map([[model.key,"malformed"]]);
  const local = {getItem:(key) => source.get(key),setItem:(key,value) => source.set(key,value),removeItem:(key) => source.delete(key)};
  const memory = model.createStore(() => local);
  assert.match(memory.notice,/illisible/);
  memory.save();
  assert.equal(source.get(model.key),"malformed");
  const blocked = model.createStore(() => { throw new Error("blocked"); });
  assert.match(blocked.notice,/indisponible/);
  answer(blocked.data,"S01","am");
  assert.equal(blocked.data.xp,20);
});

test("la réinitialisation remet la progression à zéro et conserve les préférences", () => {
  const snapshot = model.fresh();
  answer(snapshot,"S01","am");
  snapshot.prefs = { welcomed:true, voice:"test", weeklyGoal:5, transcripts:true };
  snapshot.diagnostic.done = true;
  const source = new Map([[model.key,JSON.stringify(snapshot)],["other-app","untouched"]]);
  const local = {getItem:(key) => source.get(key),setItem:(key,value) => source.set(key,value),removeItem:(key) => source.delete(key)};
  const store = model.createStore(() => local);
  const stale = model.createStore(() => local);
  assert.equal(store.resetProgress(),true);

  const saved = model.createStore(() => local).data;
  assert.equal(saved.xp,0);
  assert.deepEqual(json(saved.prefs),snapshot.prefs);
  assert.deepEqual(json(saved.completed),{});
  assert.equal(saved.history.length,0);
  assert.equal(saved.diagnostic.done,false);
  assert.equal(saved.active,null);
  assert.equal(saved.parked.length,0);
  assert.equal(source.get("other-app"),"untouched");

  assert.equal(stale.resetProgress(),false);
  assert.equal(stale.data.xp,20);
  assert.equal(model.createStore(() => local).data.xp,0);

  const failing = model.createStore(() => local);
  answer(failing.data,"S01","am");
  local.setItem = () => { throw new Error("storage"); };
  assert.equal(failing.resetProgress(),false);
  assert.equal(failing.data.xp,20);
});
