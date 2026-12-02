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
  assert.equal(getMotionMode(), "lite");
  globalThis.window = { localStorage: { getItem: () => { throw Error("denied"); } }, matchMedia: () => ({ matches: false }) };
  assert.equal(getMotionMode(), "lite", "storage-denied must stay lightweight");
  window.localStorage.getItem = () => "full";
  assert.equal(getEffectiveMotionMode(), "full", "explicit full choice must work");
  window.matchMedia = () => ({ matches: true });
  assert.equal(getEffectiveMotionMode(), "off", "OS reduced motion overrides full");
  delete globalThis.window;
  for (const route of ["index.html", "ar/index.html"]) {
    const html = await readFile(new URL(`../dist/${route}`, import.meta.url), "utf8");
    assert.match(html, /data-ssr-lang="(?:en|ar)"/);
    assert.match(html, /class="name"/);
    assert.doesNotMatch(html, /class="boot"/);
    assert.doesNotMatch(html, /(?:src|href)="\.\/img\//);
  }
  const files = await readdir(new URL("../dist/assets/", import.meta.url));
  assert.equal(files.filter((file) => file.endsWith(".woff2")).length, 6, "retain only the six original font subsets");
  const entry = files.find((file) => /^index-.*\.js$/.test(file));
  assert((await stat(new URL(`../dist/assets/${entry}`, import.meta.url))).size < 380000);
  const app = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(app, /import Lenis from/);
  assert.match(app, /ready && effectiveMode === "full"/);
  assert.match(app, /import\("lenis"\)/);
  console.log("PASS root assets for EN/AR, safe lightweight defaults, full/OS precedence, matching prerender, six original fonts and deferred heavy modules");
} finally { delete globalThis.window; await close(); }
