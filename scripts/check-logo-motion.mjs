import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSourceServer } from "./source-server.mjs";

// Source-only regression checks. No browser or extra resident Vite/cache instance.
const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const css = source("src/logo-motion.css");
const chrome = source("src/components/Chrome.tsx");
const main = source("src/main.tsx");
const { server, close } = await createSourceServer({ configFile: false, appType: "custom", server: { middlewareMode: true, watch: null } });
try {
  const { Mark } = await server.ssrLoadModule("/src/components/Mark.tsx");
  const html = renderToStaticMarkup(createElement(Fragment, null,
    createElement(Mark, { animate: true, id: "same", size: 120 }),
    createElement(Mark, { id: "same" }),
    createElement(Mark, { id: "foot", size: 26 }),
  ));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, "every SVG instance needs unique IDs even with repeated semantic IDs");
  for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) assert(ids.includes(id), `unresolved SVG resource ${id}`);
  assert.equal((html.match(/<svg\b/g) ?? []).length, 6);
  assert.equal((html.match(/class="mk-fill"/g) ?? []).length, 6);
  assert.equal((html.match(/class="mk-line"/g) ?? []).length, 2, "only the boot mark draws an outline");
  assert.equal((html.match(/class="mk-sheen"/g) ?? []).length, 6);
  const shapes = [
    "0,8 18,8 37.55,65.5 50.32,28 68.32,28 46.56,92 28.56,92",
    "118.64,8 100.64,8 81.09,65.5 68.32,28 50.32,28 72.08,92 90.08,92",
  ];
  for (const points of shapes) assert(html.includes(`points="${points}"`), "the original W polygon must remain unchanged");
  assert.equal((html.match(/aria-hidden="true"/g) ?? []).length, 3);
  assert.equal((html.match(/focusable="false"/g) ?? []).length, 6);
  console.log("PASS original two-plane W geometry, unique SVG resources, clipped sheen and decorative semantics");

  assert(main.indexOf('import "./logo-motion.css"') > main.indexOf('import "./enhancements.css"'));
  assert.doesNotMatch(css, /\binfinite\b|rotateY\(360deg\)|\bblur\(/);
  const ends = [...css.matchAll(/animation:\s*mark-[\w-]+\s+(\d+)ms(?:\s+(\d+)ms)?/g)].map((m) => Number(m[1]) + Number(m[2] ?? 0));
  assert(ends.length >= 10, "the finite signature timeline is present");
  const hold = Number(chrome.match(/setTimeout\(\(\) => setExit\(true\), (\d+)\)/)?.[1]);
  const exit = Number(chrome.match(/onDone\(\);\s*\}, (\d+)\)/)?.[1]);
  assert(Math.max(...ends) <= hold - 50, "all mark details settle before boot exit");
  assert(hold + exit <= 1800, "the complete intro must remain short");
  assert.match(chrome, /window\.addEventListener\("keydown", skip\)/);
  assert.match(chrome, /window\.addEventListener\("pointerdown", skip\)/);
  console.log(`PASS finite timeline ends at ${Math.max(...ends)}ms; boot exit starts at ${hold}ms, finishes at ${hold + exit}ms; skip retained`);

  for (const mode of ["lite", "off"]) {
    assert(css.includes(`html[data-motion="${mode}"] .mk *`));
    assert(css.includes(`html[data-motion="${mode}"] :is(.mk-line, .mk-sheen)`));
    assert(css.includes(`html[data-motion="${mode}"] .mk::before`));
  }
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /animation: none !important; transition: none !important/);
  assert.match(css, /\.logo:focus-visible \.mk-sheen/);
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\)/);
  assert.match(source("src/App.tsx"), /return reduced \|\| sessionStorage\.getItem\("booted"\) === "1"/);
  assert.match(source("src/lib/util.tsx"), /return effectiveMode !== "full"/);
  assert.match(source("src/pro.css"), /body \{ background: transparent; \}/);
  console.log("PASS keyboard/pointer feedback, static Lite/Off/OS override, once-per-session boot and restored cosmic layering preserved");
} finally {
  await close();
}
