import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSourceServer } from "./source-server.mjs";

const { server, close } = await createSourceServer({
  configFile: false,
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const { I18nProvider } = await server.ssrLoadModule("/src/i18n.tsx");
  const { CvDownloads, getCvDownloadHref } = await server.ssrLoadModule("/src/components/CvDownloads.tsx");
  const { cvTracks } = await server.ssrLoadModule("/src/data/cv.ts");

  assert.deepEqual(
    cvTracks.map((track) => track.id).sort(),
    ["frontend", "fullstack", "mobile"].sort(),
    "CV selector must expose the three configured disciplines",
  );

  for (const lang of ["en", "ar"]) {
    const html = renderToStaticMarkup(
      createElement(
        I18nProvider,
        { initialLang: lang, syncDocument: false },
        createElement(CvDownloads),
      ),
    );

    assert.match(html, /data-cv-selector/);
    assert.match(html, /<section[^>]+id="cv-downloads"/);
    assert.match(html, /data-cv-selected-role="fullstack"/);
    assert.match(html, new RegExp(`data-cv-selected-language="${lang}"`));
    assert.match(html, /hidden=""/i, "interactive controls must stay hidden until hydration");

    const defaultHref = getCvDownloadHref("fullstack", lang);
    assert.match(html, new RegExp(`href="${defaultHref.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}"[^>]*download`));

    const fallbackHrefs = [...html.matchAll(/data-cv-fallback-link[^>]+href="([^"]+)"/g)].map((match) => match[1]);
    const expectedHrefs = cvTracks.flatMap((track) => [track.files.en, track.files.ar].map((file) => `/${file}`));
    assert.equal(new Set(fallbackHrefs).size, 6, `${lang}: no-JS fallback must contain six distinct PDF links`);
    assert.deepEqual(new Set(fallbackHrefs), new Set(expectedHrefs), `${lang}: fallback must use the configured PDF paths`);

    for (const track of cvTracks) {
      for (const pdfLanguage of ["en", "ar"]) {
        assert.equal(
          getCvDownloadHref(track.id, pdfLanguage),
          `/${track.files[pdfLanguage]}`,
          `${track.id}/${pdfLanguage}: selector mapping must use the configured PDF path`,
        );
      }
    }

    console.log(`PASS CV selector SSR contract: ${lang} default and six-link fallback`);
  }
} finally {
  await close();
}
