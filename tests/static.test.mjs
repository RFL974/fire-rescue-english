import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("les ressources critiques de l'application existent", async () => {
  for (const file of ["index.html", "styles.css", "missions.js", "app.js", "manifest.webmanifest", "sw.js", "assets/icon-192.png", "assets/icon-512.png"]) {
    await access(new URL(file, root));
  }
});

test("les scripts sont chargés dans l'ordre et un repli est prévu", async () => {
  const html = await readFile(new URL("index.html", root), "utf8");
  assert.ok(html.indexOf("missions.js") < html.indexOf("app.js"));
  assert.match(html, /Impossible de lancer l’application/);
  assert.match(html, /<noscript>/);
});

test("la PWA conserve les fichiers nécessaires hors ligne", async () => {
  const worker = await readFile(new URL("sw.js", root), "utf8");
  for (const file of ["index.html", "styles.css", "missions.js", "app.js", "manifest.webmanifest"]) assert.ok(worker.includes(file));
});
