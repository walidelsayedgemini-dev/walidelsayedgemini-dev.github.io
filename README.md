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

`src/data/cv.ts` defines Full-stack, Mobile and Front-end tracks in English and Arabic. The six ready PDFs are committed under `public/cv/` and linked from Contact and the static home fallback. The existing EN/AR filenames remain Full-stack defaults.

To regenerate the PDFs without browser automation:

```bash
python3 -m pip install -r scripts/requirements-cv.txt
pnpm cv:pdf
```

The generator loads verified portfolio data through Vite, writes temporary HTML and a manifest to `/tmp/`, and converts them with WeasyPrint. PDF conversion requires the normal WeasyPrint/Pango system prerequisites. Website builds reuse the committed PDFs and do not depend on Python or a browser.

## Silent project previews and recording drafts

The original `public/vid/` clips remain unchanged. `src/data/project-stories.ts` holds bilingual recording drafts and short descriptive caption cues. `node scripts/generate-tours.mjs` produces six WebVTT files and two editable script packs in `public/tours/`; `pnpm build` regenerates them automatically. Project dialogs and standalone case-study pages offer user-initiated video controls, both caption languages and readable text.

The 7–8 second clips are silent. The roughly 30-second drafts are suggestions for Walid to record, not existing narration transcripts and not automatically synchronized to those shorter clips. An authentic voice-over requires his actual recording and a longer capture or edit. No testimonials, ratings or new business-impact claims were invented. Public-source notes and the source/HTTP-only performance review are under `research/`.
