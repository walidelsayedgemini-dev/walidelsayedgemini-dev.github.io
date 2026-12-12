import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { featuredIds, homeRoutes, projectPath } from "./static-pages.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const origin = "https://walidelsayedgemini-dev.github.io";
const routeFile = (route) => {
  const parts = route.split("/").filter(Boolean);
  return path.join(dist, ...parts, "index.html");
};
const readRoute = async (route) => readFile(routeFile(route), "utf8");
const valueOf = (html, regexp, name) => {
  const match = html.match(regexp);
  assert.ok(match, `missing ${name}`);
  return match[1];
};
const routes = [
  ...homeRoutes.map(({ path }) => path),
  ...featuredIds.flatMap((id) => [projectPath(id, "en"), projectPath(id, "ar")]),
];
assert.equal(routes.length, 8, "the public set must have exactly eight pages");

const titles = new Set();
const pages = new Map();
for (const route of routes) {
  const html = await readRoute(route);
  pages.set(route, html);
  const title = valueOf(html, /<title>([\s\S]*?)<\/title>/i, `title for ${route}`);
  assert.ok(!titles.has(title), `duplicate title: ${title}`);
  titles.add(title);
  const description = valueOf(html, /<meta\s+name="description"\s+content="([^"]*)"\s*\/?\s*>/i, `description for ${route}`);
  assert.ok(description.length >= 50 && description.length <= 160, `description length ${description.length} outside 50–160 for ${route}`);
  const keywords = valueOf(html, /<meta\s+name="keywords"\s+content="([^"]*)"\s*\/?\s*>/i, `keywords for ${route}`);
  assert.ok(keywords.split(",").filter(Boolean).length >= 3 && keywords.split(",").filter(Boolean).length <= 8, `keyword count outside 3–8 for ${route}`);
  const canonical = valueOf(html, /<link\s+rel="canonical"\s+href="([^"]+)"\s*\/?\s*>/i, `canonical for ${route}`);
  assert.equal(canonical, `${origin}${route}`, `canonical mismatch for ${route}`);
  assert.match(html, /property="og:type"/i, `Open Graph type missing for ${route}`);
  assert.match(html, /property="og:title"/i, `Open Graph title missing for ${route}`);
  assert.match(html, /property="og:description"/i, `Open Graph description missing for ${route}`);
  assert.match(html, /property="og:url"/i, `Open Graph URL missing for ${route}`);
  assert.match(html, /property="og:image"/i, `Open Graph image missing for ${route}`);
  assert.match(html, /name="twitter:card"/i, `Twitter card missing for ${route}`);
  assert.match(html, /name="twitter:title"/i, `Twitter title missing for ${route}`);
  assert.match(html, /name="twitter:description"/i, `Twitter description missing for ${route}`);
  assert.match(html, /name="twitter:image"/i, `Twitter image missing for ${route}`);
  assert.match(html, /hreflang="en"/i, `English alternate missing for ${route}`);
  assert.match(html, /hreflang="ar"/i, `Arabic alternate missing for ${route}`);
  assert.match(html, /hreflang="x-default"/i, `x-default alternate missing for ${route}`);
  assert.match(html, /application\/ld\+json/, `JSON-LD missing for ${route}`);
  assert.doesNotMatch(html, /aggregateRating|"review"\s*:/i, `unsupported review/rating markup found for ${route}`);
  if (route === "/" || route === "/ar/") {
    assert.match(html, /<html lang="(?:en|ar)" dir="(?:ltr|rtl)">/i, `malformed lang/dir html element for ${route}`);
    assert.doesNotMatch(html, /<html\b[^>]*>\s*>/i, `extra closing bracket in html element for ${route}`);
    assert.match(html, /<div id="root" data-ssr-lang="(?:en|ar)"[^>]*>[\s\S]*?<h1\b/i, `home body is not inside #root for ${route}`);
    assert.match(html, /id="work"[\s\S]*?id="project-linkme"[\s\S]*?id="experience"[\s\S]*?id="about"[\s\S]*?id="stack"[\s\S]*?id="stats"[\s\S]*?id="contact"/i, `home React sections missing for ${route}`);
    assert(html.includes('id="project-brief"'), `native contact form anchor missing for ${route}`);
    assert.equal((html.match(/href="#cv-downloads"/g) ?? []).length, 3, `desktop, mobile and hero must link to one picker on ${route}`);
    assert.equal((html.match(/id="cv-downloads"/g) ?? []).length, 1, `unique CV picker on ${route}`);
    const previews = [...html.matchAll(/data-stack-preview="[^"]*"><ul>([\s\S]*?)<\/ul>/g)];
    assert.equal(previews.length, 6, `six stack groups on ${route}`);
    for (const match of previews) assert.equal((match[1].match(/<li\b/g) ?? []).length, 2, `two preview tools on ${route}`);
    const storyPrefix = route === "/ar/" ? "/ar/projects/" : "/projects/";
    assert.ok(featuredIds.some((id) => html.includes(`href="${storyPrefix}${id}/"`)), `home story links missing for ${route}`);
  } else {
    assert.match(html, /<h1\b/, `story heading missing for ${route}`);
    assert.match(html, /The challenge|التحدي/, `challenge section missing for ${route}`);
    assert.match(html, /Approach &amp; implementation|النهج والتنفيذ/, `approach section missing for ${route}`);
    assert.match(html, /Delivered outcome|ما تم تسليمه/, `outcome section missing for ${route}`);
    assert.match(html, /Verifiable project details|تفاصيل قابلة للتحقق/, `evidence section missing for ${route}`);
    assert.match(html, /<video\s+controls\s+preload="none"/, `manual video with preload=none missing for ${route}`);
    assert.match(html, /shot[-m]?[-]/i, `local project screenshot reference missing for ${route}`);
    for (const match of html.matchAll(/(?:href|src|poster)="((?:\.\.\/|\.\/)[^"]+)"/g)) {
      const assetPath = path.resolve(path.dirname(routeFile(route)), match[1]);
      await access(assetPath).catch(() => assert.fail(`missing local asset ${match[1]} referenced by ${route}`));
    }
    assert.ok(html.includes(`${origin}/img/cover-${route.split("/").filter(Boolean).at(-1)}.webp`), `project-specific OG cover missing for ${route}`);
    const projectId = route.split("/").filter(Boolean).at(-1);
    const home = route.startsWith("/ar/") ? "/ar/" : "/";
    const back = `${home}#project-${projectId}`;
    const titleAt = html.indexOf('id="story-title"'), summaryAt = html.indexOf('class="study-overview"'), detailAt = html.indexOf('id="challenge-title"');
    assert(titleAt >= 0 && titleAt < summaryAt && summaryAt < detailAt, `summary must immediately follow title, before implementation in ${route}`);
    const summary = html.slice(summaryAt, detailAt);
    assert.equal((summary.match(/<dt>/g) ?? []).length, 3, `what / why / try in ${route}`);
    assert.match(summary, /class="study-action" href="https:\/\//, `must link to real product in ${route}`);
    assert.match(html, /<\/video>\s*<\/section>\s*<nav class="study-next"/, `video must lead directly to the next step for ${route}`);
    assert.doesNotMatch(html, /project-scripts-|story-script|tour-script|draft to record|مسوّدة|نص تعليق جاهز/, `recording material leaked to visitors on ${route}`);
    assert.doesNotMatch(html, /<video[^>]+autoplay/i);
    for (const cc of ["ar", "en"]) assert(html.includes(`tours/${projectId}-${cc}.vtt`), `missing ${cc} video captions on ${route}`);
    const next = html.slice(html.indexOf('class="study-next"'), html.indexOf('</main>'));
    assert(next.includes(`href="${home}?brief=${projectId}#project-brief"`) && next.includes(`href="${back}"`), `contact intent and exact-card return in ${route}`);
    await access(path.join(dist, "case-reading.css"));
    assert(html.includes(`href="${back}" data-gallery-return`), `same-project return link missing for ${route}`);
    assert.match(html, /<section[^>]+aria-labelledby="decisions-title"/, `missing editorial rationale for ${route}`);
    assert.match(html, /<figure[^>]+data-image-viewer[^>]*>[\s\S]*?<picture>[\s\S]*?<source[^>]+shotm-[\s\S]*?<img[^>]+shot-[\s\S]*?<figcaption\b/, `responsive product image and actual caption missing for ${route}`);
    assert(html.includes(`shotm-${projectId}.webp`) && html.includes(`shot-${projectId}.webp`));
    await Promise.all(["image-viewer.css", "image-viewer.js"].map(name => access(path.join(dist, name))));
    assert.equal((html.match(/<script defer src="\/gallery-return\.js"><\/script>/g) ?? []).length, 1);
    await access(path.join(dist, "gallery-return.js"));
    const other = route.startsWith("/ar/") ? route.replace("/ar/", "/") : `/ar${route}`;
    assert.match(html, new RegExp(`href="${other.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`), `cross-language story route missing for ${route}`);
  }
}

// A proof row must lead to real, localized evidence, even without JavaScript.
for (const home of ["/", "/ar/"]) {
  const proof = valueOf(pages.get(home), /<section id="proof"[^>]*>([\s\S]*?)<\/section>/, `proof section on ${home}`);
  const rows = [...proof.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(rows.length, 3);
  const expected = new Map([["linkme", "approach-title"], ["firdaws", "decisions-title"], ["lastthread", "evidence-title"]]);
  for (const [, row] of rows) {
    assert.match(row, /<h3>[^<]+<\/h3>/);
    assert.match(row, /<p>[^<]+<\/p>/);
    const href = valueOf(row, /<a\b[^>]* href="([^"]+)"/, `evidence link on ${home}`);
    const target = new URL(href, origin);
    const id = target.pathname.split("/").filter(Boolean).at(-1);
    assert.equal(href, `${home}projects/${id}/#${expected.get(id)}`);
    assert(expected.delete(id));
    assert(pages.get(target.pathname)?.includes(`id="${target.hash.slice(1)}"`), `missing evidence target ${href}`);
  }
  assert.equal(expected.size, 0);
}

// Keep editorial recording materials in source; the deployed site needs only captions.
for (const lang of ["AR", "EN"]) {
  const file = `project-scripts-${lang}.md`;
  await access(path.join(root, "docs", "recording", file));
  await assert.rejects(access(path.join(dist, "tours", file)), { code: "ENOENT" });
}

await import("./check-story-language.mjs");
await import("./check-identity.mjs");

const manifest = JSON.parse(await readFile(path.join(dist, "manus-routes.json"), "utf8"));
assert.equal(manifest.routes.length, 8, "manifest route count mismatch");
assert.deepEqual(new Set(manifest.routes.map((entry) => entry.path)), new Set(routes), "manifest does not match generated routes");
const sitemap = await readFile(path.join(dist, "sitemap.xml"), "utf8");
assert.equal([...sitemap.matchAll(/<loc>/g)].length, 8, "sitemap must contain exactly eight canonical locations");
for (const route of routes) assert.ok(sitemap.includes(`<loc>${origin}${route}</loc>`), `sitemap lacks ${route}`);
const robots = await readFile(path.join(dist, "robots.txt"), "utf8");
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`), "robots sitemap URL must use the original origin");
const notFound = await readFile(path.join(dist, "404.html"), "utf8");
assert.match(notFound, /name="robots" content="noindex,follow"/i, "404 must be noindex");
assert.match(notFound, /<h1\b/, "404 content missing");

const github = JSON.parse(await readFile(path.join(root, "src/data/github.generated.json"), "utf8"));
const repoByName = new Map(github.repos.map((repo) => [repo.name, repo]));
const projectModule = await readFile(path.join(root, "src/data/projects.ts"), "utf8");
for (const id of featuredIds) {
  const repoName = id === "linkme" ? "LinkMe" : id === "firdaws" ? "islamic_prayer_app" : "the-last-thread";
  const repo = repoByName.get(repoName);
  assert.ok(repo, `missing repo facts for ${id}`);
  if (repo.private) {
    for (const lang of ["en", "ar"]) {
      const html = pages.get(projectPath(id, lang));
      assert.ok(!html.includes(repo.url), `private repository URL leaked into ${id} ${lang} HTML`);
    }
  }
}
assert.ok(projectModule.includes("role:"), "project roles should remain sourced from projects.ts");
console.log(`Static SEO checks passed for ${routes.length} routes, 404.html, sitemap, robots, and route manifest.`);
