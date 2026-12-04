import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

async function loadData() {
  const source = await readFile(new URL("../missions.js", import.meta.url), "utf8");
  const context = { window: {} };
  vm.runInNewContext(source, context);
  return context.window.FRE_DATA;
}

test("la banque contient les volumes annoncés", async () => {
  const data = await loadData();
  assert.equal(data.universes.length, 5);
  assert.equal(data.concepts.length, 15);
  assert.equal(data.missions.length, 51);
});

test("chaque mission référence un univers et une notion valides", async () => {
  const data = await loadData();
  const universes = new Set(data.universes.map(({ id }) => id));
  const concepts = new Set(data.concepts.map(({ id }) => id));
  const ids = new Set();
  for (const mission of data.missions) {
    assert.ok(!ids.has(mission.id), `identifiant dupliqué : ${mission.id}`);
    ids.add(mission.id);
    assert.ok(universes.has(mission.universe), `univers inconnu : ${mission.id}`);
    assert.ok(concepts.has(mission.concept), `notion inconnue : ${mission.id}`);
    assert.ok(["choice", "build", "listen"].includes(mission.type), `type invalide : ${mission.id}`);
    assert.ok(mission.answer && mission.explanation && mission.choices.length >= 3, `contenu incomplet : ${mission.id}`);
    if (mission.type === "choice" || mission.type === "listen") assert.ok(mission.choices.includes(mission.answer), `réponse absente : ${mission.id}`);
    if (mission.type === "build") {
      const available = [...mission.choices];
      for (const word of mission.answer.split(" ")) {
        const index = available.indexOf(word);
        assert.ok(index >= 0, `mot manquant « ${word} » : ${mission.id}`);
        available.splice(index, 1);
      }
    }
  }
});

test("les cinq univers comportent tous des missions", async () => {
  const data = await loadData();
  for (const universe of data.universes) {
    assert.ok(data.missions.filter((mission) => mission.universe === universe.id).length >= 10);
  }
});
