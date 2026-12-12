/// <reference path="./scripts/node-shims.d.ts" />
import { readFile } from "node:fs/promises";
import path from "node:path";
import { defineConfig, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { featuredIds, projectPath, renderHomeDocument, renderStoryDocument, renderStoryShell } from "./scripts/static-pages.mjs";

const isAssetOrInternal = (pathname: string) => /\.[^/]+$/.test(pathname) || ["/@", "/src/", "/node_modules/", "/__", "/manus-storage/", "/api/"].some((prefix) => pathname.startsWith(prefix));

const siteData = async (server: ViteDevServer) => {
  const [siteModule, projectModule, githubModule, cvModule] = await Promise.all([
    server.ssrLoadModule("/src/data/site.ts"),
    server.ssrLoadModule("/src/data/projects.ts"),
    server.ssrLoadModule("/src/data/github.ts"),
    server.ssrLoadModule("/src/data/cv.ts"),
  ]);
  const { SITE_ORIGIN, HOME_METADATA, SITE_PROFILE } = siteModule;
  const { gh } = githubModule;
  const projects = projectModule.projects.map((project: any) => {
    const repo = gh.repos.find((entry: any) => entry.name === project.repo);
    return { ...project, private: !repo || repo.private, repositoryUrl: repo && !repo.private ? repo.url : "" };
  });
  const facebookUrl = gh.social.find((url: string) => url.includes("facebook")) || SITE_PROFILE.facebookUrl;
  const data: any = {
    site: { origin: SITE_ORIGIN, home: HOME_METADATA, location: gh.profile.location || SITE_PROFILE.location },
    data: {
      projects,
      skills: projectModule.skillGroups,
      cvTracks: cvModule.cvTracks,
      profile: {
        ...SITE_PROFILE,
        location: gh.profile.location || SITE_PROFILE.location,
        bio: gh.profile.bio || SITE_PROFILE.bio,
        email: gh.profile.email || SITE_PROFILE.email,
        githubUrl: gh.profile.html_url || SITE_PROFILE.githubUrl,
        facebookUrl,
      },
    },
  };
  return data;
};

const staticSeoRoutes = (): Plugin => ({
  name: "walid-static-seo-routes",
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const pathname = new URL((request as any).url || "/", "http://vite.local").pathname;
      const isHome = pathname === "/" || pathname === "/ar/";
      const isProjectArea = pathname === "/projects" || pathname.startsWith("/projects/") || pathname === "/ar/projects" || pathname.startsWith("/ar/projects/");
      if (!isHome && !isProjectArea && isAssetOrInternal(pathname)) return next();

      const lang = pathname.startsWith("/ar/") || pathname === "/ar/projects" ? "ar" : "en";
      const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
      const knownProjectPath = featuredIds.flatMap((id) => [projectPath(id, "en"), projectPath(id, "ar")]).find((route) => route === normalizedPath);
      if (!isHome && !knownProjectPath) {
        response.statusCode = 404;
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.end(renderStoryShell({ origin: "https://walidelsayedgemini-dev.github.io", location: "Alexandria, Egypt" }, { lang, path: normalizedPath }));
        return;
      }

      try {
        const { site, data } = await siteData(server);
        let html: string;
        if (isHome) {
          let template = await readFile(path.join(server.config.root, "index.html"), "utf8");
          const assetPrefix = lang === "ar" ? "../" : "./";
          if (lang === "ar") template = template.replaceAll('href="./', 'href="../');
          html = renderHomeDocument(template, site, lang, data, assetPrefix);
          html = await server.transformIndexHtml((request as any).url || pathname, html);
        } else {
          const storyModule = await server.ssrLoadModule("/src/data/case-studies.ts");
          const id = normalizedPath.split("/").filter(Boolean).at(-1) || "";
          const project = data.projects.find((entry: any) => entry.id === id);
          const study = storyModule.caseStudies[id];
          if (!project || !study || !featuredIds.includes(id)) {
            response.statusCode = 404;
            response.setHeader("Content-Type", "text/html; charset=utf-8");
            response.end(renderStoryShell(site, { lang, path: normalizedPath }));
            return;
          }
          const highlightModule = await server.ssrLoadModule("/src/data/highlights.ts");
          const previewModule = highlightModule.previews;
          data.previews = previewModule;
          data.highlights = highlightModule.highlights;
          const { CaseOverview, StudyNextSteps } = await server.ssrLoadModule("/src/components/CaseReading.tsx");
          const props = { lang, reading: study.reading };
          data.overviewHtml = renderToStaticMarkup(createElement(CaseOverview, { ...props, live: project.live }));
          data.nextStepsHtml = renderToStaticMarkup(createElement(StudyNextSteps, {
            ...props, id, returnHref: `${lang === "ar" ? "/ar/" : "/"}#project-${id}`,
          }));
          html = renderStoryDocument(site, project, lang, study, data, "/");
        }
        response.statusCode = 200;
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.end(html);
      } catch (error) {
        response.statusCode = 500;
        response.setHeader("Content-Type", "text/plain; charset=utf-8");
        response.end(`Static route rendering failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    });


  },
  configurePreviewServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const pathname = new URL((request as any).url || "/", "http://vite.local").pathname;
      if (pathname === "/" || pathname === "/ar/" || isAssetOrInternal(pathname)) return next();
      const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
      const isKnown = featuredIds.some((id) => projectPath(id, "en") === normalizedPath || projectPath(id, "ar") === normalizedPath);
      if (isKnown) return next();
      try {
        const notFound = await readFile(path.join(server.config.root, "dist", "404.html"), "utf8");
        response.statusCode = 404;
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.end(notFound);
      } catch (error) {
        next(error);
      }
    });
  },
});

// base "./" keeps every asset URL relative so the same build works on
// Manus hosting and on GitHub Pages (user site or project site).
export default defineConfig({
  appType: "mpa",
  base: "./",
  plugins: [staticSeoRoutes(), react()],
  server: { host: "0.0.0.0", port: 3000, allowedHosts: true },
  preview: { host: "0.0.0.0", port: 3000, allowedHosts: true },
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/framer-motion") || id.includes("node_modules/motion-")) return "motion";
        },
      },
    },
  },
});
