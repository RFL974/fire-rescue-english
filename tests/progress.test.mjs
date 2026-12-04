import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const key = "fire-rescue-english.progress";
const sources = await Promise.all(["missions.js", "app.js"].map((file) =>
  readFile(new URL(`../${file}`, import.meta.url), "utf8")
));

function openApp(storage = new Map(), storageBlocked = false) {
  const handlers = {};
  const node = () => ({
    innerHTML: "",
    textContent: "",
    focus() {},
    classList: { add() {}, remove() {}, contains() { return false; } },
    querySelector: () => ({ focus() {} })
  });
  const elements = new Map();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, node());
      return elements.get(id);
    },
    querySelectorAll: () => [],
    addEventListener(name, handler) { handlers[name] = handler; }
  };
  const context = {
    document,
    localStorage: {
      getItem: (id) => storage.get(id),
      setItem(id, value) {
        if (storageBlocked) throw new Error("storage denied");
        storage.set(id, value);
      },
      removeItem: (id) => storage.delete(id)
    },
    FileReader: class {
      readAsText(json) { this.result = json; this.onload(); }
    },
    window: { addEventListener() {}, confirm: () => true, scrollTo() {} },
    navigator: {},
    setTimeout() {},
    clearTimeout() {}
  };
  vm.createContext(context);
  sources.forEach((source) => vm.runInContext(source, context));
  const click = (dataset) => handlers.click({
    target: { closest: () => ({ ...node(), dataset }) }
  });
  return {
    click,
    answer(mission, answer) {
      click({ start: mission });
      click({ answer });
    },
    restore(json) { handlers.change({ target: { id: "import-file", files: [json] } }); },
    xp: () => Number(document.getElementById("xp-value").textContent),
    view: () => document.getElementById("view").innerHTML,
    saved: () => JSON.parse(storage.get(key))
  };
}

test("une erreur conserve les XP et une reprise réussie complète le gain sans doublon", () => {
  const storage = new Map();
  const app = openApp(storage);
  app.answer("S01", "are");
  assert.equal(app.xp(), 10);
  assert.match(app.view(), /Prise de garde/);
  assert.equal(app.saved().concepts.be.status, "review");
  app.answer("S01", "am");
  app.answer("S01", "am");
  assert.equal(app.xp(), 20);
  assert.equal(openApp(storage).xp(), 20);
  assert.equal(app.saved().completed.S01.attempts, 3);
});

test("la maîtrise exige plusieurs réussites et deux contextes", () => {
  const app = openApp();
  for (let n = 0; n < 4; n += 1) app.answer("S01", "am");
  assert.equal(app.saved().concepts.be.status, "building");
  app.answer("A03", "is");
  assert.equal(app.saved().concepts.be.status, "mastered");
});

test("une sauvegarde précédente conserve XP, acquis et historique, y compris à l’import", () => {
  const earlier = {
    version: 2, xp: 220,
    completed: { S01: { attempts: 2, correct: true } },
    concepts: { be: { correct: 4, streak: 3, status: "mastered", nextReview: "2026-12-10" } },
    trainingDays: ["2026-12-03"],
    diagnostic: { done: true }
  };
  const stored = openApp(new Map([[key, JSON.stringify(earlier)]]));
  assert.equal(stored.xp(), 220);
  assert.match(stored.view(), /Lancer la série du jour/);
  stored.click({ action: "daily" });
  assert.match(stored.view(), /1\/5/);
  const imported = openApp();
  imported.restore(JSON.stringify({ application: "Fire Rescue English", progress: earlier }));
  assert.equal(imported.xp(), 220);
  assert.equal(imported.saved().concepts.be.status, "mastered");
  assert.equal(imported.saved().concepts.be.nextReview, "2026-12-10");
  assert.equal(imported.saved().completed.S01.attempts, 2);
  assert.deepEqual(imported.saved().trainingDays, ["2026-12-03"]);
  imported.restore("{invalid");
  assert.equal(imported.xp(), 220);
});

test("le blocage de localStorage affiche un avertissement et laisse les exercices utilisables", () => {
  const app = openApp(new Map(), true);
  assert.match(app.view(), /Progression non enregistrée/);
  app.answer("S01", "am");
  assert.equal(app.xp(), 20);
});
