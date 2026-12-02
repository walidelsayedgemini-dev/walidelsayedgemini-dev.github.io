import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSourceServer } from "./source-server.mjs";
import { featuredIds, homeRoutes, projectPath, renderHomeDocument, renderStoryDocument, renderStoryShell, sitemapXml } from "./static-pages.mjs";
import { renderReactHome } from "./render-home.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const { server, close } = await createSourceServer({
  configFile: false,
  root,
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});

const routeOutput = (route) => {
  const segments = route.split("/").filter(Boolean);
  return path.join(dist, ...segments, "index.html");
};
const relativeBaseFor = (route) => "../".repeat(route.split("/").filter(Boolean).length);

try {
  const [siteModule, projectModule, githubModule, highlightsModule, storiesModule, toursModule, cvModule] = await Promise.all([
    server.ssrLoadModule("/src/data/site.ts"),
    server.ssrLoadModule("/src/data/projects.ts"),
    server.ssrLoadModule("/src/data/github.ts"),
    server.ssrLoadModule("/src/data/highlights.ts"),
    server.ssrLoadModule("/src/data/case-studies.ts"),
    server.ssrLoadModule("/src/data/project-stories.ts"),
    server.ssrLoadModule("/src/data/cv.ts"),
  ]);
  const { SITE_ORIGIN, HOME_METADATA, SITE_PROFILE } = siteModule;
  const { gh } = githubModule;
  const site = { origin: SITE_ORIGIN, home: HOME_METADATA, location: gh.profile.location || SITE_PROFILE.location };
  const projects = projectModule.projects.map((project) => {
    const repo = gh.repos.find((entry) => entry.name === project.repo);
    return {
      ...project,
      private: !repo || repo.private,
      repositoryUrl: repo && !repo.private ? repo.url : "",
    };
  });
  const data = {
    projects,
    skills: projectModule.skillGroups,
    highlights: highlightsModule.highlights,
    previews: highlightsModule.previews,
    tours: toursModule.projectStories,
    cvTracks: cvModule.cvTracks,
    profile: {
      ...SITE_PROFILE,
      location: gh.profile.location || SITE_PROFILE.location,
      bio: gh.profile.bio || SITE_PROFILE.bio,
      email: gh.profile.email || SITE_PROFILE.email,
      githubUrl: gh.profile.html_url || SITE_PROFILE.githubUrl,
      facebookUrl: gh.social.find((url) => url.includes("facebook")) || SITE_PROFILE.facebookUrl,
    },
  };
  const { CaseOverview, StudyNextSteps } = await server.ssrLoadModule("/src/components/CaseReading.tsx");
  const stories = storiesModule.caseStudies;
  if (!storiesModule.caseStudyPath || typeof storiesModule.caseStudyPath !== "function") {
    throw new Error("src/data/case-studies.ts must export caseStudyPath(id, lang).");
  }

  const template = await readFile(path.join(dist, "index.html"), "utf8");
  if (!template.includes("STATIC_SEO_HEAD_START") || !template.includes("STATIC_HOME_BODY")) {
    throw new Error("Vite build output lost the static SEO/home template markers in index.html.");
  }

  for (const { path: route, lang } of homeRoutes) {
    let localizedTemplate = template;
    const assetPrefix = relativeBaseFor(route);
    if (assetPrefix) localizedTemplate = localizedTemplate.replaceAll('href="./', `href="${assetPrefix}`).replaceAll('src="./assets/', `src="${assetPrefix}assets/`);
    const markup = await renderReactHome(server, lang);
    const html = renderHomeDocument(localizedTemplate, site, lang, data, assetPrefix || "./", markup)
      .replace('<div id="root">', `<div id="root" data-ssr-lang="${lang}" data-ssr-motion="full" data-ssr-theme="dark" data-ssr-sfx="0" data-ssr-year="${new Date().getUTCFullYear()}">`);
    const output = routeOutput(route);
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, html);
  }

  for (const id of featuredIds) {
    const project = projects.find((entry) => entry.id === id);
    const study = stories[id];
    if (!project || !study) throw new Error(`Missing project or case-study data for ${id}.`);
    for (const lang of ["en", "ar"]) {
      const route = storiesModule.caseStudyPath(id, lang);
      const expected = projectPath(id, lang);
      if (route !== expected) throw new Error(`caseStudyPath(${id}, ${lang}) returned ${route}, expected ${expected}.`);
      const props = { lang, reading: study.reading };
      const storyData = { ...data,
        overviewHtml: renderToStaticMarkup(createElement(CaseOverview, { ...props, live: project.live })),
        nextStepsHtml: renderToStaticMarkup(createElement(StudyNextSteps, { ...props, id, returnHref: `${lang === "ar" ? "/ar/" : "/"}#project-${id}` })),
      };
      const html = renderStoryDocument(site, project, lang, study, storyData, relativeBaseFor(route));
      const output = routeOutput(route);
      await mkdir(path.dirname(output), { recursive: true });
      await writeFile(output, html);
    }
  }

  const manifest = JSON.parse(await readFile(path.join(root, "public/manus-routes.json"), "utf8"));
  if (!Array.isArray(manifest.routes) || manifest.routes.length !== 8) {
    throw new Error("public/manus-routes.json must contain exactly the eight public pages.");
  }
  await writeFile(path.join(dist, "sitemap.xml"), sitemapXml(site));
  await writeFile(path.join(dist, "404.html"), renderStoryShell(site, { lang: "en", path: "/404.html" }));
  console.log(`Prerendered ${homeRoutes.length + featuredIds.length * 2} localized routes and 404.html into dist/.`);
} finally {
  await close();
}
