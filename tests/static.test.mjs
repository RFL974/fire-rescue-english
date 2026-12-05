import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const scripts = ["missions.js","pedagogy.js","variations.js","field-content.js","boards.js","expanded-bank.js","glossary.js","listening-content.js","body-content.js","language.js","review-content.js","learning.js","progress.js","audio.js","diagram-art.js","diagrams.js","immersive.js","field-practice.js","pronunciation.js","app.js"];
const photos = ["airport","comms","intervention","medical","station"].map((id) => "assets/field-" + id + ".jpg");
const assets = ["styles.css","field.css", ...scripts, "manifest.webmanifest", "assets/icon-192.png", "assets/icon-512.png", ...photos];

test("les ressources critiques de l'application existent", async () => {
  for (const file of ["index.html","sw.js",...assets]) {
    await access(new URL(file, root));
  }
});

test("les scripts sont chargés dans l'ordre et un repli est prévu", async () => {
  const html = await readFile(new URL("index.html", root), "utf8");
  const found = [...html.matchAll(/<script defer src="([^"?]+)/g)].map((match) => match[1]);
  assert.deepEqual(found,scripts);
  assert.match(html, /Impossible de lancer l’application/);
  assert.match(html, /<noscript>/);
});

test("la PWA conserve les fichiers nécessaires hors ligne", async () => {
  const worker = await readFile(new URL("sw.js", root), "utf8");
  for (const file of ["index.html",...assets]) assert.ok(worker.includes(file));
  const html = await readFile(new URL("index.html",root),"utf8");
  const version = JSON.parse(await readFile(new URL("package.json",root),"utf8")).version;
  assert.ok(worker.includes('VERSION = "' + version + '"'));
  for (const file of ["styles.css","field.css",...scripts]) assert.ok(html.includes(file + "?v=" + version));
});

test("les réglages proposent la sauvegarde et les confirmations d’import et de réinitialisation", async () => {
  const app = await readFile(new URL("app.js",root),"utf8");
  assert.match(app,/Exporter la sauvegarde/);
  assert.match(app,/confirm\("Remplacer la progression/);
  assert.match(app,/button\("Réinitialiser la progression","reset-progress","danger"\)/);
  assert.match(app,/confirm\("Réinitialiser la progression/);
});
