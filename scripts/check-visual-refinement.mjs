import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSourceServer } from "./source-server.mjs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Source-render checks only: no browser, client events, network writes or screenshots.
// Never share node_modules/.vite with the platform-managed preview process.
const { server, close } = await createSourceServer({ configFile: false, server: { middlewareMode: true }, appType: "custom" });
try {
  const { I18nProvider } = await server.ssrLoadModule("/src/i18n.tsx");
  const { Hero, Nav } = await server.ssrLoadModule("/src/components/Hero.tsx");
  const { Contact } = await server.ssrLoadModule("/src/components/AboutContact.tsx");
  const { projects, projectData } = await server.ssrLoadModule("/src/data/projects.ts");
  const { Work } = await server.ssrLoadModule("/src/components/Work.tsx");
  const { Stack } = await server.ssrLoadModule("/src/components/Sections.tsx");
  const { getEffectiveMotionMode } = await server.ssrLoadModule("/src/lib/motion.ts");
  const { withModuleFallback } = await server.ssrLoadModule("/src/lib/optional-module.ts");
  const loadedComponent = () => null;
  const fallbackComponent = () => null;
  assert.equal((await withModuleFallback(async () => ({ default: loadedComponent }), fallbackComponent)).default, loadedComponent);
  let failedAttempts = 0;
  const failed = await withModuleFallback(async () => {
    failedAttempts++;
    throw new TypeError("Failed to fetch dynamically imported module");
  }, fallbackComponent);
  assert.equal(failed.default, fallbackComponent);
  assert.equal(failedAttempts, 1, "An optional import failure must not start a retry/reload loop");
  assert.equal((await withModuleFallback(() => { throw new Error("Importer unavailable"); }, fallbackComponent)).default, fallbackComponent);
  const appSource = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.match(appSource, /withModuleFallback<ComponentType>\(\(\) => import\("\.\/components\/Cosmos"\)/);
  assert.match(appSource, /className="ambient-sky"/);
  console.log("PASS optional module: success, fetch rejection and synchronous failure");
  let osReduced = false;
  let mode = "off";
  const storage = { getItem: (key) => key === "motion" ? mode : null };
  globalThis.window = {
    localStorage: storage,
    addEventListener() {},
    removeEventListener() {},
    matchMedia: (query) => ({ matches: query.includes("prefers-reduced-motion") && osReduced }),
  };
  globalThis.document = { documentElement: { dataset: { theme: "dark" } }, getElementById: () => null };
  globalThis.localStorage = storage;

  for (const lang of ["en", "ar"]) {
    globalThis.location = { search: `?lang=${lang}`, pathname: lang === "ar" ? "/ar/" : "/", hash: "" };
    const render = (Component, props = {}) => renderToStaticMarkup(
      createElement(I18nProvider, null, createElement(Component, props)),
    );
    for (const theme of ["dark", "light"]) {
      document.documentElement.dataset.theme = theme;
      const hero = render(Hero, { ready: true });
      assert.match(hero, /class="hero-copy"/);
      assert.match(hero, /class="hero-visual"/);
      assert.match(hero, /img\/walid\.webp/);
      assert.match(hero, lang === "ar" ? /وليد/ : /WALID/);
      assert.equal((hero.match(/<h1\b/g) ?? []).length, 1);
      const proof = hero.match(/<p class="hero-proof">(.*?)<\/p>/s)?.[1] ?? "";
      const fmt = new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en");
      assert.deepEqual([...proof.matchAll(/<strong>(.*?)<\/strong>/g)].map(m => m[1]),
        [projects.length, projects.filter(p => p.live).length].map(n => fmt.format(n)), "Hero proof must match real portfolio entries and demos");
      const nav = render(Nav, { openPalette() {} });
      assert.match(nav, /id="mobile-navigation"/);
      assert.match(nav, /aria-expanded="false"/);
      assert.match(nav, /class="mk/);

      const contact = render(Contact, { onCopied() {} });
      assert.match(contact, /class="contact-grid"/);
      assert.match(contact, /class="contact-direct"/);
      assert.match(contact, /class="contact-resources"/);
      assert.match(contact, /<div class="mail-row contact-mail-row"><a[^>]+href="mailto:[^"]+"/);
      assert(contact.indexOf('class="mail-row ') < contact.indexOf('class="contact-resources"'));
      const cvPaths = new Set(contact.match(/\/cv\/[^"<> ]+\.pdf/g) ?? []);
      assert.equal(cvPaths.size, 6, "All six bilingual CV downloads remain available");
      assert.match(contact, /mailto:/);
      assert.equal((contact.match(/href="mailto:/g) ?? []).length, 1);
      assert.match(contact, /<details\b(?=[^>]*\bid="project-brief")(?=[^>]*\bclass="contact-brief")[^>]*><summary/);
      assert(!contact.includes('id="project-brief-type"'), "Do not load the form until requested");
      assert.match(contact, /class="footer-preferences"/);
      assert(!contact.includes('type="password"'));

      const work = render(Work);
      assert.equal((work.match(/class="case(?: flip)?"/g) ?? []).length, 3);
      assert.equal((work.match(/class="card"/g) ?? []).length, 6);
      assert.equal((work.match(/class="case-media__open"/g) ?? []).length, 3);
      const cases = [...work.matchAll(/<article\b[^>]*\bclass="case(?: flip)?"[^>]*>[\s\S]*?<\/article>/g)];
      assert.equal(cases.length, 3);
      assert.match(cases[0][0], /id="project-linkme"/);
      assert.match(cases[0][0], lang === "ar" ? /جرّب المنصة/ : /Try the platform/);
      assert(work.indexOf('id="project-linkme"') < work.indexOf('class="wrap work-discovery"'), "Lead project belongs above search controls");
      for (const [card] of cases) {
        assert.equal((card.match(/<img /g) ?? []).length, 1);
        assert.match(card, /src="[^"]*img\/shot-[^"]+\.webp"/);
        assert.match(card, /class="case-facts"/);
        assert.match(card, /class="case-cta"><a class="btn primary" href="https:/);
        assert(!/class="(?:case-metrics|case-list|tags)"/.test(card));
      }
      for (const p of projects) {
        const repo = projectData(p);
        if (!repo.private) assert(work.includes(`href="${repo.url}"`), `${p.id}: public source missing from HTML`);
      }
      assert.equal((work.match(/class="gallery-source" href="#contact"/g) ?? []).length,
        projects.filter(p => projectData(p).private && !p.live).length, "Private demos should have a native contact link");
      assert.match(work, /aria-pressed="true"/);
      assert.match(work, /projects\/linkme\//);
      const stack = render(Stack);
      assert.match(stack, /class="stack-distribution"/);
      assert.equal((stack.match(/class="skill-group"/g) ?? []).length, 6);
      assert.match(stack, /class="legend"/);
      console.log(`PASS source-render ${lang}/${theme}: hero, nav, contact, work, stack`);
    }
  }
  for (mode of ["full", "lite", "off"]) {
    osReduced = false;
    assert.equal(getEffectiveMotionMode(), mode);
    osReduced = true;
    assert.equal(getEffectiveMotionMode(), "off");
  }
  const css = readFileSync(new URL("../src/enhancements.css", import.meta.url), "utf8");
  assert(!/@(?:font-face|import|keyframes)\b/.test(css), "No new fonts, imports or continuous animation");
  assert(css.includes('html[data-motion="off"]'));
  assert(css.includes("@media (prefers-reduced-motion: reduce)"));
  console.log("PASS motion precedence and static refinement constraints");
} finally {
  delete globalThis.window;
  delete globalThis.document;
  delete globalThis.location;
  delete globalThis.localStorage;
  await close();
}
