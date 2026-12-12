import assert from "node:assert/strict";
import { createSourceServer } from "./source-server.mjs";

const { server, close } = await createSourceServer({
  configFile: false,
  appType: "custom",
  server: { middlewareMode: true, watch: null },
});

try {
  const { projects } = await server.ssrLoadModule("/src/data/projects.ts");
  const {
    createGallerySearchIndex,
    findGalleryMatches,
    normalizeGallerySearch,
  } = await server.ssrLoadModule("/src/lib/gallery-search.ts");
  const index = createGallerySearchIndex(projects);
  const ids = (query, filter = "all") => findGalleryMatches(index, filter, normalizeGallerySearch(query)).map(({ p }) => p.id);

  for (const [prefix, project] of [["jou", "journal"], ["لين", "linkme"], ["فلا", "firdaws"], ["fir", "firdaws"]]) {
    assert(ids(prefix).includes(project), `${prefix} must work during typing`);
  }
  assert.deepEqual(ids("LinkMe"), ["linkme"]);
  assert.deepEqual(ids("Link Me"), ["linkme"]);
  assert.deepEqual(ids("لينك مي"), ["linkme"]);
  assert.deepEqual(ids("Flutter"), ["firdaws"]);
  assert.deepEqual(ids("فلاتر"), ["firdaws"]);
  assert.deepEqual(ids("TS"), ["linkme", "lastthread", "arcade", "crime"]);
  assert.deepEqual(ids("React", "mobile"), ["cheese", "arcade"]);
  assert.deepEqual(ids("Flutter", "mobile"), ["firdaws"]);
  assert.deepEqual(ids("Alexandria", "games"), ["lastthread"]);

  // Exact matching must not turn a typo or a substring into a false positive.
  assert.deepEqual(ids("LinkMeee"), []);
  assert.deepEqual(ids("art"), []);
  assert.deepEqual(ids("Flutterr"), []);

  // The precomputed key includes both bilingual text and tags, while filters remain intact.
  assert.deepEqual(ids("Capacitor"), ["lastthread", "cheese", "arcade"]);
  assert.deepEqual(ids("فلاتر", "web"), ["firdaws"]);
  assert.equal(index.find(({ p }) => p.id === "linkme").searchTokens.has("trpc"), true);
  assert.equal(index.find(({ p }) => p.id === "firdaws").searchTokens.has("فلاتر"), true);

  console.log("Bilingual gallery search checks passed: LinkMe/لينك مي, Flutter/فلاتر, exact aliases, tags, filters, and non-matches.");
} finally {
  await close();
}
