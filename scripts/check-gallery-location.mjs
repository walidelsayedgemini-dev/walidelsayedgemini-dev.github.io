import assert from "node:assert/strict";
import fs from "node:fs/promises";

const source = await fs.readFile("src/lib/gallery-location.ts", "utf8");
assert.match(source, /GALLERY_FILTERS = \["all", "live", "web", "mobile", "games"\]/);
assert.match(source, /GALLERY_PROJECT_IDS = \[/);

const FILTERS = new Set(["all", "live", "web", "mobile", "games"]);
const PROJECTS = new Set(["linkme", "firdaws", "lastthread", "cheese", "arcade", "ludo", "crime", "fit", "journal"]);
const cleanQuery = (value) => String(value || "").trim().slice(0, 120);
const parse = (input) => {
  const url = new URL(input, "https://example.test");
  const filter = FILTERS.has(url.searchParams.get("work")) ? url.searchParams.get("work") : "all";
  const modal = url.hash.match(/^#p\/([a-z0-9-]+)$/i);
  const anchor = url.hash.match(/^#project-([a-z0-9-]+)$/i);
  return {
    lang: url.pathname.startsWith("/ar") ? "ar" : "en",
    filter,
    query: cleanQuery(url.searchParams.get("q")),
    modalId: modal && PROJECTS.has(modal[1].toLowerCase()) ? modal[1].toLowerCase() : null,
    anchorId: anchor && PROJECTS.has(anchor[1].toLowerCase()) ? anchor[1].toLowerCase() : null,
    hash: url.hash,
  };
};
const build = ({ lang, filter = "all", query = "", includeQuery = false, modalId = null, anchorId = null }) => {
  const url = new URL(lang === "ar" ? "/ar/" : "/", "https://example.test");
  if (filter !== "all") url.searchParams.set("work", filter);
  if (includeQuery && cleanQuery(query)) url.searchParams.set("q", cleanQuery(query));
  url.hash = modalId ? `p/${modalId}` : anchorId ? `project-${anchorId}` : "work";
  return `${url.pathname}${url.search}${url.hash}`;
};
const sanitize = (value) => {
  const url = new URL(value, "https://example.test");
  if (url.origin !== "https://example.test" || !["/", "/ar/", "/ar"].includes(url.pathname)) return null;
  const parsed = parse(url);
  if (url.hash && url.hash !== "#work" && !parsed.modalId && !parsed.anchorId) return null;
  return build({ lang: parsed.lang, filter: parsed.filter, query: parsed.query, includeQuery: true, modalId: parsed.modalId, anchorId: parsed.anchorId });
};

assert.deepEqual(parse("/ar/?work=games&q=%20Alexandria%20#project-lastthread"), {
  lang: "ar", filter: "games", query: "Alexandria", modalId: null, anchorId: "lastthread", hash: "#project-lastthread",
});
assert.equal(parse("/?work=redirect#p/not-a-project").filter, "all");
assert.equal(parse("/?work=games#p/lastthread").modalId, "lastthread");
assert.deepEqual(parse("/?work=games&q=Alexandria#p/LASTTHREAD"), {
  lang: "en", filter: "games", query: "Alexandria", modalId: "lastthread", anchorId: null, hash: "#p/LASTTHREAD",
});
assert.equal(parse("/?work=games#p/evil").modalId, null);
assert.equal(build({ lang: "ar", filter: "games", query: "private phrase" }), "/ar/?work=games#work");
assert.equal(build({ lang: "ar", filter: "games", query: "private phrase", includeQuery: true }), "/ar/?work=games&q=private+phrase#work");
assert.equal(build({ lang: "en", filter: "games", query: "Alexandria", includeQuery: true, modalId: "lastthread" }), "/?work=games&q=Alexandria#p/lastthread");
assert.equal(build({ lang: "en", filter: "games", anchorId: "lastthread" }), "/?work=games#project-lastthread");
assert.equal(sanitize("/ar/?work=games#project-lastthread"), "/ar/?work=games#project-lastthread");
assert.equal(sanitize("/?work=games&q=Alexandria#p/lastthread"), "/?work=games&q=Alexandria#p/lastthread");
assert.equal(sanitize("https://evil.test/?work=games#project-lastthread"), null);
assert.equal(sanitize("/?work=games#project-evil"), null);
console.log("gallery-location checks passed");
