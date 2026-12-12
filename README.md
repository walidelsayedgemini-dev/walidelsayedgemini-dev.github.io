# Walid Sayed — Portfolio

Bilingual (Arabic / English) developer portfolio generated from the public GitHub profile of
[@walidelsayedgemini-dev](https://github.com/walidelsayedgemini-dev).

React 19 · TypeScript · Vite · Framer Motion · three.js · Lenis

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm sync:github    # refresh src/data/github.generated.json via the gh CLI
pnpm build
```

The original GitHub repository uses `.github/workflows/pages.yml` for Pages delivery. The managed Manus copy uses its own internal `main` checkpoint history; checkpointing is separate from publishing. Automatic publication is currently disabled, and the user's GitHub repository is not changed by saving a Manus checkpoint.

Private repositories appear only as labelled cards (no links, no commit messages).

## Role-focused CVs

`src/data/cv.ts` defines Full-stack, Mobile and Front-end tracks in English and Arabic. The six ready PDFs are committed under `public/cv/` and available in Contact. Choose a discipline and PDF language, then use one download link. Without JavaScript, a native disclosure lists the six direct links. The existing EN/AR filenames remain Full-stack defaults.

To regenerate the PDFs without browser automation:

```bash
python3 -m pip install -r scripts/requirements-cv.txt
pnpm cv:pdf
```

The generator loads verified portfolio data through Vite, writes temporary HTML and a manifest to `/tmp/`, and converts them with WeasyPrint. PDF conversion requires the normal WeasyPrint/Pango system prerequisites. Website builds reuse the committed PDFs and do not depend on Python or a browser.

## Silent project previews and recording drafts

The original `public/vid/` clips remain unchanged. `src/data/project-stories.ts` holds bilingual recording drafts and short descriptive caption cues. `node scripts/generate-tours.mjs` writes six WebVTT files to `public/tours/` and two editable, source-only script packs to `docs/recording/`; `pnpm build` regenerates them automatically. The full case studies have a silent, user-initiated video with both caption languages, followed immediately by the contextual contact and gallery-return links. The quick-look dialog does not load the video or the recording packs.

The 7–8 second clips are silent. The roughly 30-second drafts are suggestions for Walid to record, not existing narration transcripts and not automatically synchronized to those shorter clips. An authentic voice-over requires his actual recording and a longer capture or edit. No testimonials, ratings or new business-impact claims were invented. Public-source notes and the source/HTTP-only performance review are under `research/`.

## Visitor-flow regression checks

`pnpm build` checks both homepages, the three evidence links in each language and the six localized studies. `pnpm check:cv` checks the download mapping and static fallback. To exercise focus, browser history, evidence and the CV picker in Chromium against `pnpm preview`, run `node scripts/check-visitor-flows.mjs` with Playwright available. The script also accepts `PLAYWRIGHT_MODULE`, `CHROMIUM_PATH` and `PREVIEW_ORIGIN`.

For the shared CV destination, mobile stack disclosure and bilingual project search, run `node scripts/check-bilingual-search.mjs`. Against a production preview, `node scripts/check-cv-search-stack.mjs` and `node scripts/check-reading-position.mjs` exercise the actual controls, native downloads and translated study anchors. Use the same optional Playwright environment variables as above. `scripts/measure-gallery-input.mjs` measures input handling and the next frame opportunity; it does not measure field INP.
