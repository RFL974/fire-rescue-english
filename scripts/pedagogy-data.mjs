import { readFile } from "node:fs/promises";
import vm from "node:vm";

const root = new URL("../",import.meta.url);
const index = await readFile(new URL("index.html",root),"utf8");
const scripts = [...index.matchAll(/<script defer src="([^"?]+)/g)].map((match) => match[1]);
const browser = vm.createContext({window:{}});
for (const file of scripts.filter((file) => !["app.js","audio.js"].includes(file))) {
  vm.runInContext(await readFile(new URL(file,root),"utf8"),browser,{filename:file});
}
export const runtime = browser.window;
