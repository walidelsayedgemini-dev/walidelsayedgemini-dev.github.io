import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSourceServer } from "./source-server.mjs";
import { renderReactHome } from "./render-home.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const app = await readFile(path.join(root, "src/App.tsx"), "utf8");
const main = await readFile(path.join(root, "src/main.tsx"), "utf8");
const prerender = await readFile(path.join(root, "scripts/prerender.mjs"), "utf8");
const renderHome = await readFile(path.join(root, "scripts/render-home.mjs"), "utf8");

assert.match(main, /hydrateRoot\(root, app\)/, "prerendered roots must use hydrateRoot");
assert.doesNotMatch(main, /canHydrate|savedLang|localStorage\.getItem\("sfx"\)/, "saved preferences must not select createRoot over SSR hydration");
assert.doesNotMatch(app, /from "\.\/components\/(Stats|Services|Work|Sections|Journey|Proof)"/, "lower section components must not be eagerly imported by App");
for (const name of ["stats", "work", "services", "proof", "stack", "journey"]) {
  assert.match(app, new RegExp(`DeferredIsland name="${name}"`), `missing ${name} island shell`);
}
assert.match(renderHome, /ssrLoadModule\("\/src\/ssr\/HomeApp\.tsx"\)/, "SSR must use the complete server composition");
assert.match(renderHome, /key === "motion" \? "full"/, "SSR must use the Full baseline snapshot");
assert.match(prerender, /data-ssr-motion="full".*data-ssr-theme="dark".*data-ssr-sfx="0"/, "prerender must publish stable preference snapshots");

const { server, close } = await createSourceServer({
  configFile: false,
  root,
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});
try {
  for (const lang of ["en", "ar"]) {
    const html = await renderReactHome(server, lang);
    assert.equal((html.match(/data-deferred-island=/g) ?? []).length, 6, `${lang}: expected six deferred islands`);
    for (const id of ["top", "work", "services", "proof", "stack", "about", "journey", "contact"]) {
      assert.equal((html.match(new RegExp(`id="${id}"`, "g")) ?? []).length, 1, `${lang}: ${id} must have one stable target`);
    }
    const chapterOrder = ['id="top"', 'data-deferred-island="work"', 'id="experience"', 'id="about"', 'data-deferred-island="stats"', 'id="contact"'];
    const positions = chapterOrder.map(token => html.indexOf(token));
    assert(positions.every((position, i) => position >= 0 && (!i || position > positions[i - 1])), `${lang}: work → experience → contact`);
    assert.match(html, /id="contact"[\s\S]*mailto:/, `${lang}: contact links must remain in SSR HTML`);
    assert.match(html, /project-brief|mailto:/i, `${lang}: contact/form content must remain discoverable`);
    assert.doesNotMatch(html, /<section[^>]*>\s*>/, `${lang}: malformed nested section markup`);
    assert.doesNotMatch(html, /<div id="root"[\s\S]*<div id="root"/, `${lang}: duplicate root`);
  }
} finally {
  await close();
}
console.log("Startup hydration source/SSR checks passed for EN and AR; no dist build was run.");
