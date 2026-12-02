import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { createSourceServer } from "./source-server.mjs";

const { server, close } = await createSourceServer({ configFile: false, appType: "custom", server: { middlewareMode: true, watch: null } });
try {
  const { asset } = await server.ssrLoadModule("/src/lib/util.tsx");
  const { getMotionMode, getEffectiveMotionMode } = await server.ssrLoadModule("/src/lib/motion.ts");
  for (const base of ["https://site.example/", "https://site.example/ar/", "https://site.example/ar/projects/linkme/"]) {
    for (const file of ["img/walid.webp", "cv/Walid-Sayed-CV-AR.pdf", "vid/linkme.mp4", "tours/linkme-ar.vtt"]) {
      assert.equal(new URL(asset(file), base).pathname, `/${file}`);
    }
  }
  assert.equal(getMotionMode(), "full");
  globalThis.window = { localStorage: { getItem: () => { throw Error("denied"); } }, matchMedia: () => ({ matches: false }) };
  assert.equal(getMotionMode(), "full", "storage-denied must retain the animated default");
  for (const saved of ["lite", "off"]) {
    window.localStorage.getItem = () => saved;
    assert.equal(getEffectiveMotionMode(), saved, "saved motion choices must remain respected");
  }
  window.localStorage.getItem = () => "full";
  assert.equal(getEffectiveMotionMode(), "full", "explicit full choice must work");
  window.matchMedia = () => ({ matches: true });
  assert.equal(getEffectiveMotionMode(), "off", "OS reduced motion overrides full");
  delete globalThis.window;
  for (const route of ["index.html", "ar/index.html"]) {
    const html = await readFile(new URL(`../dist/${route}`, import.meta.url), "utf8");
    assert.match(html, /data-ssr-lang="(?:en|ar)"/);
    assert.match(html, /var m="full"/, "HTML and React must share the animated default");
    assert.doesNotMatch(html, /href="[./]*story\.css"/, "the complete React home does not need story styles after Vite rewrites paths");
    assert.match(html, /class="name"/);
    assert.doesNotMatch(html, /class="boot"/);
    assert.doesNotMatch(html, /(?:src|href)="\.\/img\//);
  }
  const files = await readdir(new URL("../dist/assets/", import.meta.url));
  assert.equal(files.filter((file) => file.endsWith(".woff2")).length, 6, "retain only the six original font subsets");
  assert(!files.some((file) => /^three-.*\.js$/.test(file)), "the living sky must not bring back the heavy WebGL runtime");
  const scriptBytes = await Promise.all(files.filter((file) => file.endsWith(".js")).map(async (file) => (await stat(new URL(`../dist/assets/${file}`, import.meta.url))).size));
  assert(scriptBytes.reduce((sum, bytes) => sum + bytes, 0) < 650000, "all JS, including optional panels, must stay below 650KB decoded");
  const entry = files.find((file) => /^index-.*\.js$/.test(file));
  assert((await stat(new URL(`../dist/assets/${entry}`, import.meta.url))).size < 380000);
  const app = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(app, /import Lenis from/);
  assert.match(app, /ready && effectiveMode === "full"/);
  assert.match(app, /import\("lenis"\)/);
  assert.match(app, /isScrolling === "smooth"/);
  const sky = await readFile(new URL("../src/components/Cosmos.tsx", import.meta.url), "utf8");
  assert.match(sky, /getContext\("2d"/);
  assert.match(sky, /!Number\.isFinite\(lastProjection\.ax\)/, "initial projection must run, including at zero orientation");
  for (const figure of ["Orion", "Cassiopeia", "Leo", "Ursa Major", "Cygnus"]) assert(sky.includes(`name: "${figure}"`));
  assert((await stat(new URL("../public/img/sky-nebula.webp", import.meta.url))).size < 25000);
  console.log("PASS EN/AR root assets, animated default/preferences, static content, JS/pixel-safe sky budgets, five real constellations and intent-only scroll work");
} finally { delete globalThis.window; await close(); }
