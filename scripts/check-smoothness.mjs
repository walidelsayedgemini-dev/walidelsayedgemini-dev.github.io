import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSourceServer } from "./source-server.mjs";

// Source-only checks: no browser, screenshots, synthetic clicks or external writes.
const { server, close } = await createSourceServer({ configFile: false, appType: "custom", server: { middlewareMode: true, watch: null } });
try {
  const { dampingFactor, sectionScrollDuration, easeOutCubic } = await server.ssrLoadModule("/src/lib/motion-profile.ts");
  const { scrollToId } = await server.ssrLoadModule("/src/lib/util.tsx");
  for (const hz of [60, 90, 120]) {
    let value = 0;
    for (let frame = 0; frame < hz; frame++) value += (1 - value) * dampingFactor(1000 / hz);
    assert(Math.abs(value - (1 - Math.exp(-14))) < 1e-10, `cursor damping drift at ${hz} Hz`);
  }
  assert.equal(dampingFactor(0), 0);
  assert.equal(dampingFactor(-1), 0);
  assert(dampingFactor(5000) < 1, "tab resume should be clamped, not a violent jump");
  for (const distance of [-100000, -700, 0, 100, 1200, 100000]) {
    assert(sectionScrollDuration(distance) >= 0.45 && sectionScrollDuration(distance) <= 1.05);
    assert.equal(sectionScrollDuration(distance), sectionScrollDuration(-distance));
  }
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(2), 1);
  console.log("PASS consistent cursor damping at 60/90/120 Hz and bounded navigation easing");

  let mode = "full";
  let osReduced = false;
  let materialized = false;
  let resized = false;
  let completed = 0;
  const requests = [];
  const native = [];
  const target = {
    getBoundingClientRect() { assert(materialized, "sections must be materialized before target measurement"); return { top: 1400 }; },
    scrollIntoView(options) { native.push(options); },
  };
  globalThis.document = {
    getElementById: (id) => id === "work" ? target : null,
    documentElement: { classList: { add(name) { assert.equal(name, "sections-ready"); materialized = true; } } },
  };
  globalThis.window = {
    localStorage: { getItem: () => mode },
    matchMedia: () => ({ matches: osReduced }),
    __lenis: {
      resize() { resized = true; },
      scrollTo(element, options) { assert.equal(element, target); assert(resized); requests.push(options); },
    },
  };
  globalThis.getComputedStyle = () => ({ scrollMarginTop: "112px" });
  scrollToId("work", () => completed++);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].offset, -112);
  assert.equal(requests[0].immediate, false);
  requests[0].onComplete();
  assert.equal(completed, 1);
  assert.equal(requests.length, 1, "landing must not trigger a second corrective scroll");
  osReduced = true;
  scrollToId("work");
  assert.equal(requests.at(-1).immediate, true, "OS reduced motion overrides active Lenis");
  delete window.__lenis;
  osReduced = false;
  for (mode of ["lite", "off"]) { scrollToId("work"); assert.equal(native.at(-1).behavior, "instant"); }
  scrollToId("missing", () => { throw new Error("missing target must be a no-op"); });
  console.log("PASS stable one-step navigation, real header offset and instant Lite/Off/OS override");

  const source = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  assert.match(source("src/App.tsx"), /syncTouch: false/);
  assert.match(source("src/App.tsx"), /withModuleFallback<ComponentType>/);
  assert.match(source("src/components/Hero.tsx"), /const still = effectiveMode !== "full"/);
  assert.match(source("src/components/Hero.tsx"), /const parallax = effectiveMode === "full" && desktop/);
  assert.match(source("src/components/Chrome.tsx"), /dampingFactor\(/);
  assert.doesNotMatch(source("src/components/Chrome.tsx"), /rx \+= \(x - rx\) \* 0\.18/);
  assert.match(source("src/components/Services.tsx"), /scrollToId\("work", \(\) =>/);
  assert.match(source("src/components/Extras.tsx"), /if \(effectiveMode !== "full"\)\s*\{\s*document\.documentElement\.classList\.remove\("fx"\);\s*return;/);
  console.log("PASS native touch, desktop-only hero parallax, immediate reduced entrances and retained Cosmos safeguard");
} finally {
  delete globalThis.window;
  delete globalThis.document;
  delete globalThis.getComputedStyle;
  await close();
}
