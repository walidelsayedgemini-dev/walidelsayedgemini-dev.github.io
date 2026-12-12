# TODO — Walid Sayed Portfolio

Source of truth: GitHub account `walidelsayedgemini-dev` (profile, 9 repos: 4 public + 5 private, languages, commits, images, live sites). No invented facts.

- [x] **Boot + Hero**: terminal boot-sequence preloader ("git clone ...") then hero with huge kinetic name, rotating role text, GitHub avatar, WebGL particle field (three.js) reacting to the mouse, sweeping "Pharos" beam. Respects prefers-reduced-motion.
- [x] **Live stats strip**: animated counters for repos, commits, languages, active days; live GitHub API pill (public repos, last push time) with baked fallback data when the API is unreachable.
- [x] **Projects gallery**: all 9 repositories with real images from the repos / screenshots of deployed sites; tilt-on-hover cards, tech tags, live-demo + repo links; private repos get a lock badge and no link.
- [x] **Skills**: animated language bar using real byte shares from GitHub; tech cloud extracted from the projects' package.json / pubspec.
- [x] **Timeline**: real commit heatmap (per day, per project) from first commit to today + terminal-style feed of latest commit messages (public repos only).
- [x] **About**: ICT teacher at Alex Dream Language School, Alexandria, Egypt; GitHub photo; story of education/games/apps projects. Only profile data.
- [x] **Language**: instant AR (RTL) / EN (LTR) toggle, auto-detected from the browser, persisted.
- [x] **Navigation extras**: Ctrl+K command palette, custom cursor, scroll progress bar, smooth scrolling.
- [x] **Contact**: copy-email button, GitHub + Facebook links, collaboration call-to-action.
- [x] **Quality**: responsive, fast, reduced-motion support, SEO meta + OG image, `/manus-routes.json`.
- [x] **Delivery**: checkpoint saved; site pushed to the user's GitHub (public repo with GitHub Pages workflow).

## Reverted assistant redesign

- [x] Restored the original portfolio source from `c7d7f08` in both the local `source` worktree and managed Preview. Removed the editorial redesign CSS, added Process section and other redesign changes. Did not integrate the generated logo. The user's GitHub and published site were not changed by this rollback.

## Original design evolution — stellar gold

- [x] **Preserve the liked original:** Keep the current dark cosmic layout, oversized name, original W, portrait, case studies, real project data, CVs, all social/source/demo links, Arabic/English and RTL/LTR. Do not restore the rejected editorial redesign or use the pending blue generated logo.
- [x] **Stellar gold:** Make the existing gold brighter, metallic and star-like across name, W, buttons, accents and the living sky. Add restrained glints without obscuring content; retain readable light mode and reduced-motion behavior.
- [x] **Project discovery:** Add bilingual search and useful category filters over all real projects, accurate counts, reset and an empty state; preserve default featured case studies and private-repo restrictions.
- [x] **Visitor motion control:** Provide saved Full/Lite/Off choices in both languages, honor system reduced motion, reduce GPU work on mobile and suspend background motion in hidden tabs.
- [x] **Safe delivery:** Verify TypeScript/build/HTTP, keep changes local to the user's source worktree and save a managed Preview checkpoint only. Do not publish or push to the user's GitHub.

Implementation evidence: `src/data` and public portrait/CVs remain unchanged. The default gallery retains 3 case studies plus 6 cards; search/categories use all 9 projects with metadata-derived counts. Motion preference drives Cosmos, parallax, Lenis, cursor, Framer Motion and `html[data-motion]` CSS; Full/Lite/Off is stored and device reduced motion takes priority. `pnpm check`, `pnpm build`, `git diff --check` and HTTP 200 checks for the route manifest, app, portrait, styles and both PDF CVs passed on 2026-12-01. No browser-based visual inspection was performed for this change.

The focused read-only integration review passed the original-design, search, private-link and motion wiring checks, and identified JS-driven opacity reveals still running in Off. These were corrected with `useReveal`, instant modal/palette/toast transitions and a static language bar; card tilt resets on preference changes, previews do not autoplay in reduced modes, and programmatic scrolling is immediate. Source-render tests confirmed full animation, instant Lite/Off output and the device reduced-motion override. TypeScript/build and diff checks passed again after the correction. Publication remains disabled; this commit is for the managed Preview history only.

## Conversion and content upgrade — accepted 2026-12-01

- [x] **Richer selected case studies:** For Link Me, Firdaws and The Last Thread, explain the design goal/challenge, Walid's recorded role, implementation decisions and delivered outcome in AR/EN. Reuse real project screenshots/video and repository-derived facts. No invented research, business impact or numeric results. Make each story reachable from the existing gallery/modal and through a crawlable standalone URL while preserving private-source restrictions.
- [x] **Clearer opening:** Keep the original W, portrait, huge name and stellar-gold composition; replace the long intro with a concise value proposition and make work/contact the two clear CTAs, retaining CV access. Preserve instant bilingual/RTL switching and motion preferences.
- [x] **Credible proof, not fabricated endorsements:** Add a clearly labelled evidence-of-work area grounded in available project data, live demos and public code/CI where actually public. No fake testimonials, certifications, customer logos, star ratings or invented achievements; real testimonial data remains empty until supplied.
- [x] **Project brief composer:** Provide bilingual accessible fields for optional name/email, project type, budget/currency, timeframe and required short description. Validate input, display the generated message for review, open an encoded email draft only by visitor action and offer copy fallback. Keep direct email/CV/social options. Explain that this opens the visitor's email app and does not send automatically; do not store personal data or add a backend.
- [x] **Search/social-ready static content:** Build meaningful initial HTML for home EN/AR and the three selected case studies in both languages; unique title/description/canonical/OG/Twitter/JSON-LD, real absolute original public origin, the original stellar-gold share banner plus real project-specific cover previews, updated sitemap and route manifest. Unknown static pages must not intentionally map to a success/soft-404 route. Do not claim publication or indexing of this preview.

- [x] **Performance and accessibility:** Defer heavy decorative WebGL until after content, retain responsive/lazy media and image dimensions, improve keyboard/focus behavior for dialogs, keep form status/errors accessible and maintain AR/EN, light/dark and Full/Lite/Off behavior. Verify code/build/HTTP plus focused read-only integration review; save a managed Preview checkpoint only and keep the user's GitHub untouched.

Evidence (2026-12-01): `pnpm check`, `pnpm build` (including prerender and static assertions for 8 routes) and `git diff --check` passed. HTTP-only checks confirmed all 8 pages carry meaningful HTML, one H1, expected language and social metadata; missing project and generic page paths return 404/noindex. Vite uses multi-page behavior rather than SPA fallback. Pure tests passed field boundaries, optional fields, bilingual draft generation, exact URI encoding and subject header-control stripping. Server-render tests passed AR/EN Proof output and exclusion of private source URLs. The focused read-only integration review returned PASS with no remaining confirmed blocker. Original W, portrait, OG artwork and source project/highlight/GitHub facts are unchanged. No browser-based inspection, email sending, PII persistence, new backend, publication or push to the user's GitHub was performed. The managed Preview checkpoint is the delivery artifact; generated `dist` is reproducible and not committed.


## Role-targeted proof, CVs and narrated-tour preparation — accepted 2026-12-01

- [x] **Trustworthy project evidence:** Keep testimonials empty unless Walid supplies an authentic quotation, attribution, source and permission to publish. Do not invent customer reviews, ratings, awards, employer endorsements, download figures, business impact or achievement totals. Make the existing proof section stronger only with the three selected projects' verifiable shipped features, live demos, public repositories and case-study links. Clearly distinguish project features from user outcomes.
- [x] **Three focused CV tracks in two languages:** Generate Full-stack, Mobile and Front-end CVs in both English and Arabic (six PDFs total) from existing verified profile, work and project data only. Each version must prioritize its relevant skills and selected projects, use its own role title and summary, remain readable on one A4 page, and have a stable downloadable URL. Preserve the existing Full-stack EN/AR filenames or point the existing default CV links to equivalent new files. Add a bilingual selector/download area with direct links for all role/language combinations; retain the current quick-download affordances.
- [x] **Project video tours:** For Link Me, Firdaws and The Last Thread, provide short bilingual narration-ready scripts grounded in `case-studies.ts`/`highlights.ts`, alongside the existing original silent preview videos. Videos must be user-initiated (`controls`, no autoplay, deferred network via `preload="none"`), and the full script must be accessible as text. Never synthesize or imply Walid's voice; label voice recording as pending authentic input from Walid. Store editable script files for recording.
- [x] **Performance and accessibility pass:** Review actual build output and static assets; retain responsive image dimensions, lazy/deferred media, and deferred WebGL. Improve any confirmed keyboard, visible-focus, semantic-label, reduced-motion, bilingual direction or download/video usability issue found in source. Avoid adding runtime tracking or a backend. Validate TypeScript, production build/static assertions, HTTP responses, asset sizes and `git diff --check`; do not use browser tools, screenshots, Playwright or Puppeteer to inspect/test the app.
- [x] **Preview-only delivery:** Save the result as a managed Webdev checkpoint for preview only; keep automatic publishing off. Do not publish or commit/push to Walid's GitHub repository.

Evidence to record after implementation: number and paths of generated bilingual role CVs; route/component links to downloadable copies and narrated-tour scripts; confirmed distinction between existing silent footage and pending authentic narration; build/type/static checks, route HTTP, static bundle/assets size observations and diff status. If source evidence for testimonials or external impact remains unavailable, leave those claims out and state the precise material needed from Walid.

Evidence (2026-12-01): Six PDFs in `public/cv/` passed one-page A4, text extraction and PDF page-layout checks, with Full-stack default filenames preserved. All six are linked through `CvDownloads` at Contact and through each localized static home. `ProjectTour` and the six standalone case pages use the unchanged original silent MP4s with native controls, no autoplay, `preload="none"`, six bilingual VTT tracks and two downloadable narration draft packs under `public/tours/`. The text expressly distinguishes drafts from authentic narration and from the shorter 7–8 second footage. Font files decreased from 528,836 B / 23 files to 206,424 B / 6 files (60.97%); CSS is 94,167 B. Final JS inventory is in `research/build-after.json`; no Lighthouse or WCAG certification is claimed. TypeScript/build/static checks and diff checks passed, all 8 HTML routes and all PDF/VTT/script resources returned HTTP 200, unknown pages returned 404, and FFmpeg decoded the original MP4s without errors. The read-only integration review found one static skip-target issue; both generated main targets now have `tabindex="-1"`, confirmed in built output and HTTP on all 8 routes. The ambiguous nine-shipped-products wording was changed to a documented-project count rather than inventing a release/impact total. Testimonials remain empty, and the user's source repository HEAD remains `c7d7f08` with local file copies only.

- [ ] **Authentic voice-over (needs Walid):** Supply separate clean recordings for the three narration drafts; a full narrated video needs longer original footage or an agreed edit, not a falsely attributed generated voice.
- [ ] **Authentic testimonials/impact (needs source):** Supply the real quote, named attribution, source and publication permission, or a document/link supporting any new numerical result or award. No such claims were inserted.

Preview-delivery evidence: managed checkpoint `efaaf300e1963b7ae46335a7a136da9cf19009be` was recorded successfully on the internal Webdev `origin/main`. Automatic publication remained false; this did not publish a site or push to the user's separate GitHub repository. The local source copy still has HEAD `c7d7f08c9834e71c410e2bd8789e46dcb48d7211`; only intended files were copied there. This final outcome-status note is a documentation-only follow-up to that implementation checkpoint.

## Professional visual refinement — current request, 2026-12-01

- [x] **Refine, do not replace the original identity:** Deliver a visibly more professional version of the liked cosmic dark / stellar-gold portfolio, retaining Walid's exact portrait, the original geometric W, oversized kinetic name and alternating featured cases. Do not introduce a new brand, replacement images, new fonts, invented claims or additional product features.
- [x] **Cohesive hierarchy and surfaces:** Improve hero balance, navigation, section rhythm, spacing, typography, project-media framing, button hierarchy and card consistency. Reduce competing borders/glows so the real work and the name are focal points; keep all existing project data, navigation targets, search/filter states, dialogs, source/demo/case-study links and private-source restrictions working.
- [x] **A deliberate contact composition:** Reorganize existing contact copy, direct mail/social actions, CV downloads and project-brief form into a balanced desktop composition and natural single-column mobile flow. Preserve all six downloads, every field, draft/copy behavior, truthful email explanation and footer motion controls.
- [x] **Consistent responsive/bilingual presentation:** Apply matching restrained polish to the standalone story pages. Preserve AR/EN, logical RTL layout, warm light theme, Full/Lite/Off and OS reduced motion, visible keyboard focus and usable touch targets; do not use browser tools/screenshots/Playwright for this general visual-refinement request.
- [x] **Preview-only delivery:** Validate source/diagnostics, TypeScript, production/static build, HTTP routes and assets, `git diff --check` and one focused read-only integration review. Save a managed Preview checkpoint with auto-publish off; only copy intended files to Walid's separate local source repository, without committing or pushing it.

Implementation evidence (2026-12-01): `enhancements.css` now owns coherent surface, border, radius and spacing tokens; a restrained floating desktop nav and full-screen-safe mobile nav surface; balanced hero columns with the same portrait/arch/W/name; quieter shared card surfaces; framed project media and clearer CTA hierarchy; a contained language-distribution panel; and a responsive contact split with direct actions first in source order. `public/story.css` matches the restrained framing, spacing, focus and RTL treatment without new assets/fonts. No changes to data, translations, original media, six CVs, tours, package dependencies, route manifest or logo metadata. The read-only integration review found one inconsistent Arabic font fallback in static CSS; it was removed, retaining only Arabic line-height improvements. No other confirmed integration blockers were reported.

Validation: `pnpm check`, final `pnpm build` (including TypeScript and assertions for 8 localized static routes/404/SEO), `node scripts/check-visual-refinement.mjs`, recursive CSS parsing and `git diff --check` passed. The reusable source-render check covers EN/AR × dark/light for Hero/Nav/Contact/Work/Stack, the preserved 3 featured cases + 6 gallery cards, six CV paths, and Full/Lite/Off with OS reduced-motion precedence. HTTP verified the eight pages, six PDFs and original portrait/OG/CSS assets as 200, unknown routes as 404. No browser-based visual inspection or accessibility certification is claimed. Final compiled assets: CSS 115,057 B (two chunks; 24,972 B gzip), JS 1,124,397 B, fonts unchanged at 206,424 B. No new runtime dependency, font, image, video or continuous animation was introduced. Intended files are mirrored only into the existing local source worktree; its HEAD remains `c7d7f08c9834e71c410e2bd8789e46dcb48d7211`. The managed checkpoint is for Preview history only; publication remains off and the user's GitHub is untouched.

## Reported Cosmos dynamic-import failure — 2026-12-01

- [x] **Restore the lazy sky module:** Fix the confirmed `three.js` optimized-dependency `504 Outdated Optimize Dep`, ensure the live `Cosmos.tsx` response and its direct ESM dependency graph return JavaScript successfully, and keep Three.js outside the initial production entry chunk.
- [x] **Keep optional decoration non-fatal:** If Cosmos cannot be fetched, preserve the CSS star-sky fallback without an unhandled rejection, blank page, reload loop or changes to Full/Lite/Off behavior.
- [x] **Protect the live Vite cache:** Give the source-render test its own temporary cache, clean it afterward, and confirm running that test does not remove/change the live dependency metadata or invalidate its module URLs. Correct the independently confirmed extra `>` in localized home HTML and guard against regression.
- [x] **Preview-only recovery:** Restart only the platform-managed existing dev command, verify TypeScript/build/source checks and the affected HTTP module graph, save a Preview checkpoint with publishing off, and copy intended files to the separate local source repository without a commit/push there.

Regression evidence (2026-12-01): reproduced that `Cosmos.tsx` was served successfully while its optimized `three.js` dependency failed with `504 Outdated Optimize Dep`; Vite's shared cache was being invalidated by four auxiliary SSR source servers. All four now use a unique temporary cache and disable unnecessary dependency discovery; caches are removed on close, and the visual source check no longer loads the app's Three.js optimizeDeps list. The final full regression passed: 9-module Cosmos ESM graph stayed HTTP 200 with unchanged URLs before/after source-render checks, CV generation and full `pnpm build`; live `_metadata.json` hash stayed unchanged and no auxiliary cache remained. Optional import success, fetch rejection and synchronous throw paths passed; EN/AR × dark/light source renders passed. The production output keeps Cosmos/Three.js in separate deferred chunks; localized home tags passed the no-extra-`>` assertion. Public Preview ingress returned HTTP 200 for Cosmos and the optimized Three.js module. TypeScript, 8-route prerender/static checks, build and diff checks passed. The existing platform-managed dev service is running/listening, with no second resident server; source facts, original media, CSS, CV PDFs and tour files are unchanged. Intended files are mirrored only into the existing separate local source worktree, whose HEAD remains `c7d7f08c9834e71c410e2bd8789e46dcb48d7211`. This change is for the internal managed Preview checkpoint only; automatic publication remains false, with no publication or user-GitHub push.

## نعومة وسلاسة أعلى — طلب وليد، 2026-12-01

- [x] **دخول سريع وهادئ:** تقصير انتظار مقدمة W، وتقليل تأخير ومسافة ظهور الاسم والصورة والأزرار، مع الحفاظ على الشعار الأصلي وتخطي المقدمة وظهورها مرة واحدة. Lite وOff وتقليل الحركة يعرضون المحتوى فورًا.
- [x] **تنقل وحركة أنعم:** سكرول أقل ثقلًا بالماوس دون تغيير اللمس الطبيعي، تنقل أقسام بلا إعادة تصحيح تسبب قفزة، parallax وإمالة أقل، ومؤشر لا تختلف سرعته مع معدل الشاشة. النوافذ لا تحرّك الخلفية، والحركة تبقى محكومة بـFull/Lite/Off وتقليل الحركة.
- [x] **صقل بصري أكثر نعومة:** توحيد توقيت التفاعلات وحدود وظلال ورفع الكروت وتكبير الأغلفة بشكل أهدأ؛ اتساق لصفحات القصص. الإبقاء على الهوية الكونية والذهبي النجمي والصورة وW والعربية/الإنجليزية وRTL والوضع الفاتح وكل الروابط والحقول والسير والمشاريع دون أصول أو ادعاءات جديدة.
- [x] **تسليم المعاينة فقط:** نجاح TypeScript والبناء وفحص المصدر وHTTP وعزل كاش Cosmos ومراجعة تكامل مستقلة؛ حفظ checkpoint داخلي دون نشر، ونسخ الملفات المقصودة إلى المصدر المحلي فقط دون commit أو push فيه.

أدلة التنفيذ والفحص (2026-12-01): المقدمة تستقر عند 1000ms ثم تتلاشى في 450ms، وأزمنة رسم/ملء/دوران نفس W مضغوطة لتكتمل قبل التلاشي. ظهور المحتوى أقصر وبإزاحات أصغر؛ parallax مرتبط بارتفاع المقدمة ومفعّل للشاشات الكبيرة فقط. Lenis بإيقاع أقصر ولمس أصلي، والتنقل يجهّز ارتفاعات الأقسام مرة واحدة قبل القياس، ويستعمل مسافة رأس القسم الحقيقية دون سكرول تصحيحي ثانٍ. إمالة الصور والكروت مخمّدة ومحدودة؛ المؤشر يستعمل تخميدًا أسيًا مستقلًا عن معدل الشاشة ويتوقف عند الاستقرار. أزرار المغناطيس محصورة في إزاحة صغيرة ولا تفحص DOM كاملًا لكل حدث مؤشر. قائمة الموبايل والنوافذ بتلاشي قصير، وتبقى البؤرة والقفل وinert وتقليل الحركة محفوظة.

نجح `check-smoothness.mjs` في تحقق حسابي للتخميد عند 60/90/120Hz، حدود زمن التنقل، القياس بعد تجهيز الأقسام، عدم إعادة التصحيح، وLite/Off وأولوية تقليل الحركة. نجح TypeScript وفحص المصدر EN/AR × light/dark، تحليل CSS المتداخل، البناء وفحوص المسارات الثمانية و404 وSEO، و`git diff --check`. أعاد HTTP المسارات الثمانية و6 سير PDF والصورة وstory.css بنجاح، والمسار المجهول 404. ظلت روابط Cosmos واعتماداته وهاش كاش المعاينة سليمة بعد مولدات المصدر وCV والبناء الكامل؛ Three.js ما زال مؤجلًا. البيانات والوسائط وW والخطوط والسير والجولات لم تتغير. لا فحص متصفح أو قياس FPS/Lighthouse أو ادعاء اعتماد إتاحة. المراجعة المستقلة أكدت التكامل وحددت نقطة واحدة: طبقة .fx كانت تخفي العناوين في Lite حتى دخول الشاشة. صُحّحت لتعمل في Full فقط، وأضيف فحص مصدر تراجعي لذلك. أعيدت الفحوص المتأثرة بعد التصحيح ونجحت. تُحفظ هذه النسخة في سجل المعاينة الداخلي فقط، وتُنسخ الملفات المقصودة إلى المصدر المحلي مع بقاء HEAD عند `c7d7f08c9834e71c410e2bd8789e46dcb48d7211` دون commit أو push فيه؛ النشر مغلق.

## استعادة النجوم المميزة — طلب وليد، 2026-12-01

- [x] **إظهار النجوم بعد بدء الصفحة:** تشخيص طبقتَي السماء الحية وبديل CSS، ثم إصلاح ترتيب الطبقات بحيث تظهر النجوم بدل أن يحجبها لون أساس الصفحة.
- [x] **الحفاظ على الخلفيتين:** إبقاء قاعدة داكنة في الوضع الداكن وقاعدة فاتحة في الوضع الفاتح، مع بقاء نجوم الـCSS البديلة عند غياب WebGL، وعدم تغيير Full/Lite/Off أو أولوية تقليل الحركة.
- [x] **الحفاظ على الهوية الأصلية:** عدم تغيير صورة وليد أو شعار W الهندسي أو الذهب النجمي، وعدم المساس بالمحتوى والروابط.
- [x] **المعاينة فقط:** تحقق من المعاينة بعد انتهاء المقدمة، واحفظ checkpoint داخليًا فقط؛ لا نشر للموقع ولا commit/push لمستودع GitHub الخاص بوليد.

أدلة التنفيذ (2026-12-01): السبب كان خلفية `body` المعتمة المرسومة فوق الطبقات الثابتة ذات `z-index: -1`. وضع لون الأساس على `html` وجعل خلفية `body` شفافة أظهر النجوم واحتفظ بالأسود الكوني؛ اختبار DOM أكد خلفية فاتحة (`rgb(246, 242, 233)`) وبديل sky منخفض الظهور (`0.05`) عند `data-theme="light"`. لقطة المعاينة بعد الإصلاح تُظهر حقل النجوم الذهبي/الأبيض خلف الصورة وشعار W الأصليين. نجح `pnpm check` و`pnpm build` وفحوص الصفحات الثمانية/404/SEO و`git diff --check`. ظل `publishing.auto_publish=false`، ولم يُنشر الموقع ولم يُدفع شيء إلى GitHub الخاص بوليد.


## حركة شعار W أكثر احترافية — طلب وليد، 2026-12-01

- [x] **توقيع ضوئي قصير وناعم:** استبدال اللفة الكاملة في المقدمة بتجميع هادئ لجزئي W الأصليين، رسم الحواف، انتقال إلى الذهب ولمعة نهائية، مع استقرار واضح قبل الخروج وإمكانية التخطي.
- [x] **لوجو الترويسة حاضر دائمًا:** الحفاظ على هندسة W والذهبي والنجوم؛ إضافة استجابة ضوئية محدودة للماوس والكيبورد دون دوران متكرر أو اختفاء الشعار.
- [x] **احترام الحركة والهوية:** Lite/Off وتقليل الحركة يعرضون العلامة مكتملة بلا حركة إضافية؛ لا تغيير للصورة أو حقل النجوم أو البيانات أو الروابط، ولا مكتبات أو أصول جديدة.
- [x] **تسليم معاينة فقط:** فحص المصدر والتوقيت وTypeScript والبناء وHTTP، حفظ checkpoint داخلي ونسخ الملفات المقصودة محليًا فقط دون commit/push إلى GitHub الخاص بوليد أو نشر.

أدلة التنفيذ (2026-12-01): نفس إحداثيات VA/VB وقناع التقاطع؛ معرفات SVG فريدة لكل نسخة، ولمعة مقصوصة داخل هندسة W. `logo-motion.css` محمّل بعد الأنماط القديمة ويستبدل الدوران والاختفاء الدوري بتجميع ورسم وتعبئة ولمعة غير متكررة؛ استجابة الماوس محصورة في المؤشر الدقيق مع بديل focus-visible للكيبورد. تنتهي التفاصيل عند 1300ms ويبدأ خروج المقدمة عند 1350ms، وتكتمل عند 1800ms، مع بقاء التخطي والظهور مرة في الجلسة. Lite/Off وتقليل حركة الجهاز يوقفون الحركة واللمعة ويعرضون الذهب مكتملًا. نجح `check-logo-motion.mjs` و`check-smoothness.mjs` وفحص المصدر EN/AR × dark/light وTypeScript والبناء وفحوص المسارات الثمانية و404 وSEO و`git diff --check`. HTTP أعاد 200 للمسارات والأنماط وMark وCosmos واعتماد Three.js والصورة؛ لم تُمس طبقات السماء أو الأصل المرئي. المراجعة المستقلة أكدت عدم وجود blocker. لا متصفح أو لقطات أو قياس FPS فعلي لهذا التحسين؛ الأدلة مصدر/توقيت/بناء/HTTP. النشر مغلق والحفظ داخلي للمعاينة، والمصدر المحلي يبقى دون commit أو push.

## إصلاح البطء والأخطاء — طلب وليد، 2026-12-02

- [x] تحميل أولي أخف وأسرع بتقليل الموارد غير الضرورية وتأجيل تحميل الأجزاء الثقيلة حتى الحاجة إليها.
- [x] تصفح وتمرير أكثر سلاسة بتخفيف تكلفة المؤثرات والحركات، خصوصًا على الهواتف والأجهزة محدودة الأداء.
- [x] إصلاح أخطاء التشغيل والروابط والأصول المفقودة التي يكشفها فحص الموقع.
- [x] إصلاح العيوب المكتشفة في التنقل والتفاعلات وعرض صفحات المشاريع على الهاتف والكمبيوتر.
- [x] الحفاظ على التصميم الحالي ومحتوى البورتفوليو ودعم العربية والإنجليزية.

أدلة التنفيذ (2026-12-02): جُلب آخر GitHub source مرتين وبقي عند 4fffe48؛ لا Pull Requests مفتوحة. أُزيل انتظار Boot، وأصبح Lite الافتراضي مع اختيار Full المحفوظ وبديل نجوم CSS. Three.js/Cosmos وLenis خارج التحميل الافتراضي؛ خُفّضت دقة وكثافة وكلفة رسم Full، ويتوقف في التبويب المخفي وتحت المقدمة في الوضع الفاتح. صُحّح asset() للجذر: 22 مسارًا مكسورًا في العربية صاروا 200. صُحّحت الروابط بعد التحقق من خصوصية LinkMe وysn-crime-files الحالية دون تغيير خصوصية أي مستودع، واستُبعدت رسائل المصادر الخاصة من تغذية النشاط.

HTML الأولي أصبح React مطابقًا للواجهة مع hydration في الإعداد الافتراضي والخطوط في CSS المبكر. انخفض JavaScript المحمل افتراضيًا في الاختبار المحلي من 1,107,775 B إلى نحو 536,715 B (~52%). CLS المحلي بعد الإصلاح: 0.0062 للكمبيوتر EN، و0.0014 للموبايل AR، و0.0026 للموبايل EN. هذه قياسات Chromium محلية دون محاكاة شبكة أو شهادة Lighthouse، وليست ضمانًا لسرعة أي جهاز.

نجح TypeScript والبناء وفحوص المسارات الثمانية و404، وcheck-performance/check-smoothness/check-logo-motion/check-visual-refinement. اختبارات المتصفح EN/AR/موبايل نجحت في الأصول والمرشحات والنوافذ والبؤرة وفك قفل الموبايل دون أخطاء تشغيل. نجحت استعادة اللغة/URL، وأولوية تقليل الحركة، وفشل chunk اختياري مع بقاء الموقع، ورفض نسخ البريد دون رسالة نجاح كاذبة، وتشغيل نجوم Full دون Boot أو أخطاء. المراجعة المستقلة أكدت التكامل وصُحح فتح روابط palette داخل نقرة المستخدم لمنع حظر popups. التصميم والصورة والشعار الأصلي والبيانات الأساسية والسير والجولات محفوظة. تُحفظ النسخة في المعاينة فقط وتُنسخ التغييرات للمصدر المحلي؛ لم يُدفع شيء إلى GitHub الخاص بوليد ولم يُنشر الموقع.

## توجيه التسليم المحدّث — وليد، 2026-12-02

«كل تعديل ارفعه وادمجة في جيت هاب». هذا التوجيه الأحدث يحل محل قيود المعاينة فقط في سجلات الطلبات السابقة. تُرفع الإصلاحات المختبرة إلى GitHub وتُدمج في `source`، ثم يُتابع البناء وتحديث `main` ونشر GitHub Pages. لا يُدمج المصدر الخام في فرع ناتج البناء، ولا force-push أو إعادة كتابة التاريخ. التعليمات المستمرة موجودة في `AGENTS.md`.

## إعادة الأنيميشن بتوازن — طلب وليد، 2026-12-02

- [x] إعادة الحركة الكاملة افتراضيًا: الاسم والصورة والنجوم والماركيه والإحصاءات والتفاعلات، بدل جعل Lite الافتراضي.
- [x] إعادة حركة W عند الدخول دون شاشة انتظار تحجب المحتوى، مع احترام Lite/Off وتقليل الحركة.
- [x] الحفاظ على إصلاحات العربية والروابط واستقرار التحميل وتخفيف GPU وتأجيل الأجزاء الثقيلة وإيقاف الحركة في التبويب المخفي.

أدلة التنفيذ: عاد Full افتراضيًا في HTML وReact، مع بقاء اختيار الزائر وقرار نظام التشغيل. رسم W يعمل في الترويسة مع بقاء المحتوى فوريًا؛ لم تُعد شاشة Boot الحاجبة أو تكلفة السماء القديمة. نجحت TypeScript والبناء والمسارات الثمانية و404 والفحوص المتأثرة والمراجعة المستقلة. اختبار Chromium محلي أكد حركة الشعار والحلقة والماركيه وتشغيل Canvas في الكمبيوتر EN والموبايل AR، وبقاء Lite وتقليل الحركة بلا Canvas. لا أخطاء تشغيل أو صور مكسورة أو تجاوز عرض أو قفل للصفحة؛ CLS المحلي الكامل 0.0041 للكمبيوتر و0.0010 للموبايل AR. هذه ليست قياسات Lighthouse ولا ضمان FPS. محفوظة في `research/animation-restore-browser.json`.

التسليم المطلوب وفق توجيه وليد: رفع التعديل ودمجه في GitHub source، ثم متابعة بناء main ونشر GitHub Pages والتأكد من النسخة الحية؛ نجاح الفحوص المحلية وحده ليس اكتمالًا للنشر.

## تحسين عميق للثقل — طلب وليد، 2026-12-02

وليد: «عوز شغل كتير الموقع تقيل و عوز احسن من كده». التحسين هذه المرة يستهدف العمل المستمر للمعالج والرسوميات والتحميل، لا تغيير Full إلى Lite أو إلغاء الأنيميشن.

- [x] تقليل كلفة رسم الخلفية وإعادة الطلاء والعمل المستمر أثناء التمرير، مع بقاء النجوم والكوكبات والشهب والحركة الكاملة افتراضيًا.
- [x] جعل المحتوى والتفاعلات أسرع في الظهور والاستجابة على الكمبيوتر والموبايل، والحفاظ على التصميم النجمي الذهبي والصورة وW والمحتوى الحقيقي والعربية والإنجليزية.
- [x] إزالة العمل الذي لا يفيد الشاشة الحالية، واحترام Lite/Off وتقليل الحركة وعدم تشغيل مؤثرات مخفية أو خلف نوافذ التفاعل.
- [x] قياس قبل/بعد في نفس البيئة وتوضيح حدود القياس، إصلاح أي عطل متأثر، ومراجعة مستقلة دون إضافة اعتماديات أو خدمات غير لازمة.

التسليم وفق توجيه وليد: جلب التحديثات أولًا، رفع كل تعديل مقصود ودمجه في source، ثم متابعة main وGitHub Pages والتأكد من الموقع الحي. جُلب المصدر عند البداية: eb840ff، ولا طلبات دمج مفتوحة.

التنفيذ: استُبدلت Three/WebGL وقت التشغيل بمحرك Canvas2D خفيف ذي sprites مخزنة وإسقاط كروي لنفس بيانات الكوكبات الخمس. نسيج السحابة 12KB مستخرج من shader الموقع الأصلي نفسه، لا أصل بديل أو تصميم جديد. بقيت حركة النجوم والشهب والغبار والمنظور والحلقة والاسم والصورة وW والماركيه، مع ميزانية رسم مليون بكسل للكمبيوتر و340 ألفًا للأجهزة الصغيرة وجودة متكيفة، وتعليق الرسم في التبويب المخفي وخلف النوافذ وخارج مقدمة الوضع الفاتح. أُزيل اعتماد Three وحُفظ CSS fallback عند فشل Canvas أو النسيج.

توقّف Lenis عن التحميل والدوران بلا تفاعل: يبدأ عند أول نية تمرير ويتوقف RAF بعد استقرار الحركة. تفضيل الحركة صار باشتراك متصفح واحد، ومراقب العناوين يفحص العناصر الجديدة فقط، وطلبات الإحصاءات مؤجلة. خُفّضت طبقات البلور وإعادة الطلاء مع إبقاء الأنيميشن الأساسي؛ تتوقف حركة المقدمة والماركيه خارج الشاشة. لا يُحمَّل story.css في React prerender الكامل، وتبقى صفحات القصص والبديل الساكن بتنسيقهما الصحيح. صُحّحت ملاحظات المراجع المستقل عن تباين الوضع الفاتح وشارات الصور وبوابة CSS وإعادة رسم resize المخفي.

القياس المحلي المتسق للحركة Full: JavaScript المحمل في الكمبيوتر 1,102,995→552,311 بايت (أقل 49.9%)، والموبايل 1,084,220→552,311 (أقل 49.1%). أثناء نافذة سكون 5 ثوانٍ انخفض TaskDuration المحلي للكمبيوتر 4.52→0.80 ثانية، وللموبايل 4.71→2.30 ثانية؛ وفي تسلسل التمرير المحدد 5.54→1.73 و5.71→3.51 ثانية. هذه قياسات Chromium في Sandbox، مع SwiftShader للنسخة القديمة ومحاكاة CPU ×4 للموبايل، وليست قياس جهاز وليد أو Lighthouse أو ضمان FPS. لا نعمم نسب المعالج على كل الأجهزة. CLS المحلي 0.0043 للكمبيوتر و0 للموبايل AR. الأدلة: runtime-deep-before/after.json في research.

نجح TypeScript والبناء والمسارات الثمانية و404 وSEO وفحوص المصدر والحركة. الاختبار الفعلي أكد إسقاط sprites النجوم لا Canvas فارغًا، وعدم طلب Three، وتوقف الخلفية خلف البحث وقائمة الموبايل، ونوم Lenis بعد الاستقرار، والتبديل الحي Full/Lite وتقليل الحركة من النظام. نجح الوضع الفاتح EN/AR وتباين القائمة والشارات، وتعليق السماء خارج المقدمة، وفشل النسيج وفشل Canvas مع بقاء الموقع. لا أخطاء تشغيل أو صور محتوى مكسورة أو تجاوز عرض. الأدلة: runtime-deep-interactions.json وruntime-deep-targeted.json. فُحص الشكل باللغتين مع بقاء الهوية والأصول.

متابعة فحص النشر: Vite يعيد كتابة `/story.css` إلى مسار نسبي قبل prerender؛ شُدّدت إزالة المورد وفحوصها لتشمل `./` و`../`، بدل فحص المسار المطلق وحده. هذا يحذف طلب CSS زائدًا بحجم 20KB من الصفحة الرئيسية الفعلية، ولا يغير صفحات القصص أو نتائج قياس JavaScript/الرسم المذكورة أعلاه.

## تحميل أولي أخف وتنظيف وتواصل مباشر — وليد، 2026-12-02

وليد وافق: «اعمل كل ده» على المقترحات الأربعة التالية. أحدث GitHub source عند البداية 0adec6f؛ لا طلبات دمج مفتوحة، والنسختان نظيفتان.

- [x] الاستفادة من HTML الجاهز عبر hydration في Full وLite/Off والثيم/الصوت واللغتين دون إعادة بناء الواجهة افتراضيًا أو hydration mismatches؛ تظل الحركة Full افتراضيًا واختيارات الزائر وتقليل حركة الجهاز محفوظة.
- [x] تحميل كود تفاعلات الأقسام تحت المقدمة قرب الاحتياج بدل تضمين الكل في بداية الصفحة، مع بقاء HTML والمحتوى والروابط وSEO، ومنع قفزات التخطيط وكسر hash/deep links أو التنقل/البحث أو إعادة ربط observers.
- [x] تنظيف طبقات CSS الزائدة ونقل الحركات البسيطة إلى CSS حيث يقلل ذلك الاعتماد/الكلفة فعلًا، بنفس هوية النجوم والذهبي والصورة وW وحركة الاسم والعربية وRTL والوضع الفاتح وتفضيلات الحركة؛ لا إلغاء الأنيميشن كحل.
- [ ] ترقية نموذج brief إلى إرسال حقيقي مناسب لـGitHub Pages، مع حالات انتظار/قبول/فشل صادقة وحماية سبام وتكرار، وعدم كشف أسرار أو إرسال بيانات دون فعل الزائر، وتوضيح خدمة معالجة الرسائل والإبقاء على بدائل البريد والنسخ. أي تفعيل بريد يحتاج المالك يظل شرطًا مفتوحًا موضحًا حتى اكتماله.

كل تعديل مقصود يُختبر ويُرفع ويُدمج في source، ثم يُتابع نشر main وGitHub Pages؛ نتائج القياس محلية وليست ضمانًا لأداء جهاز معين.

التنفيذ: صار الجذر والأجزاء المؤجلة تستخدم HTML المبني نفسه ولقطات ثابتة للغة/الحركة/الثيم/الصوت/السنة. كود Stats/Work/Services/Proof/Stack/Journey يتحمل عند الاقتراب أو نية التفاعل، بينما HTML كامل وروابطه موجودة فورًا؛ About/Contact ما زالا eager. تغيير اللغة عمدًا ينشّط الأجزاء المتبقية لترجمة محتواها؛ المساران EN/AR العاديان يظلان مؤجلين. أزيل 2,870 بايت/76 سطر CSS ميتة وحركات Framer سطحية غير لازمة، مع بقاء هوية وأنيميشن المقدمة. أرقام الإحصاءات الحقيقية ظاهرة حتى دون JavaScript.

الأدلة: نجح TypeScript والبناء والمسارات الثمانية و404 وSEO وفحوص startup/contact/performance/smoothness/logo/visual. Chromium المحلي أكد بقاء Hero/Nav وH1 الأصلي عند تحميل اللغتين والثيم الفاتح/الصوت وLite وتقليل الحركة؛ تبديل اللغة يعيد أنيميشن H1 المقصود فقط دون إعادة بناء الجذر أو أخطاء React. نجحت أول نقرة زر وأول نقرة جسم كارت وأول كتابة بحث مع تأخير chunk، وopen-project و#p/deep link وEscape والتنقل بعد تبديل اللغة. عند فشل Work chunk أو تعطيل JavaScript ظل محتواه وروابطه وصوره ظاهرًا؛ لا تجاوز عرض. صُححت نقرة جسم الكارت وفق المراجعة المستقلة الوحيدة.

القياس المحلي النهائي: JavaScript المحمل أولًا 552,296→533,126 بايت (أقل 3.47%)، وentry 356,560→324,480 بايت. CLS للكمبيوتر Full نحو0.0016، وللموبايل AR صفر في هذه الجولة؛ عند مصالحة لغة محفوظة مختلفة عن مسار الصفحة نحو0.007. هذه قياسات Chromium/Sandbox ومحاكاة CPU×4 للموبايل، ليست Lighthouse أو جهاز وليد أو ضمان FPS. ملفات portfolio-startup-*.json تحفظ الدليل؛ لا ننسب تخفيضًا كبيرًا جديدًا للمعالج دون قياسه.

الفورم: كود Web3Forms+hCaptcha مكتمل ومختبر بردود وهمية فقط، مع موافقة صريحة، معاينة قبل الإرسال، honeypot، قفل متزامن، مهلة20ث، timestamp-only cooldown، ومنع إعادة إرسال ملخص قُبل سابقًا ولو أُرسل ملخص آخر بينهما. النجاح يعني قبول المزود فقط وليس وصول البريد. لا CAPTCHA أو POST قبل الموافقة والتفعيل، ولا تخزين محلي لمحتوى الرسالة. public/contact-config.json يحتوي accessKey فارغًا عمدًا؛ بريد/نسخ الملخص متاحان. إنشاء الخدمة توقف عند تحقق Cloudflare بعد محاولة يدوية؛ لم تُرسل رسالة تفعيل ولم نحصل على UUID. يلزم المالك إكمال إنشاء النموذج وتفعيل hCaptcha وإرسال UUID العام، ثم نربطه وننشر ونؤكد اختبار بريد واحد. النقطة الرابعة ليست مكتملة تشغيليًا حتى ذلك.

## وضوح بصري وتجربة استخدام سلسة — 2026-12-02 مساءً

- [x] تقديم المشاريع بنتيجة ودور حقيقي ولقطة منتج ووصول واضح لأفضل إجراء، ونقل عدد commits والتفاصيل التقنية بعيدًا عن واجهة الكارت. تبقى روابط المشاريع الحقيقية والدراسات والبحث والفلاتر متاحة.
- [x] تبسيط الهيرو وإظهار ٩ مشاريع موثقة و٣ تجارب مباشرة باللغتين مع أولوية زر الأعمال، والحفاظ على الصورة والاسم وW والنجوم.
- [x] حصر الذهب البارز في القرارات والتركيز وتحسين المسافات والحدود، النص والأهداف اللمسية والاتجاهين، دون اعتماد على hover أو إضافة مؤثرات دائمة/فيديو تلقائي/مكتبات.
- [x] جعل راسلني ونسخ البريد مباشرين، اختيار CV واضح دون تكرار بالقسم، وbrief عند الحاجة مع fallback صادق في غياب تفعيل الخدمة.
- [ ] مقارنة نفس التمرير وأول فتح مشروع وكتابة البحث قبل/بعد على موبايل محاكى أبطأ؛ إصلاح أي تراجع مؤكد، مراجعة تكامل مستقلة، اختبارات ورفع ودمج source وتحقق Pages.

تنفيذ جولة المساء: لثلاثة المشاريع المميزة ثلاث لقطات حقيقية بدل تسع صور متراكبة، مع نتيجة ودور ونقرتين واضحتين للتجربة أو القصة. الستة الأخرى لها وصف موجز وتفاصيل وطلب عرض، والروابط العامة/قيود الخاص ظاهرة حتى من دون JavaScript. تظل الحركة الكاملة والهوية والصورة وW. البريد والنسخ مباشران، والست سير PDF في موضع واحد بالقسم. نموذج المشروع يتحمّل عند فتحه فقط ولا يفقد المدخلات عند الطي. إرسال Web3Forms غير مفعّل كما في الجولة السابقة؛ لم تُرسل أي رسالة أثناء الاختبار.

التحقق: نجح TypeScript والبناء و٨ مسارات و404، واختبارات HTML/SEO والحركة والتحميل والتواصل. اختُبر عرض 360px عربي فاتح و390px إنجليزي داكن: ترتيب الهيرو، الأهداف اللمسية الأساسية بحد 44px، البحث والفلاتر والروابط، البريد والنسخ والمسودة، واستمرار الصفحة دون تجاوز عرض أو أخطاء تشغيل. بعد مراجعة مستقلة أُعيدت روابط الكود/طلب العرض للـHTML الساكن. نجحت نقرة الكارت والكتابة قبل تحميل قسم الأعمال، الرابط العميق، Escape، وفشل ملفات القسم/النافذة/النموذج، وإلغاء JavaScript. اختبارات المزود بردود محلية فقط.

الدليل `research/ux-mobile-comparison.json`: نفس Chromium ومقاس 390×844 وحركة Full وتباطؤ CPU ×4، ثلاث مرات لكل نسخة. الوسيط قبل/بعد: فتح التفاصيل من 639.4 إلى 372.5ms، ظهور نتيجة البحث الصحيحة من 198.8 إلى 174.2ms. خلال نفس تمرير 1820px كان مجموع المهام الطويلة من 525 إلى 259ms وعددها من 7 إلى 4، لكن وسيط أكبر فجوة بين الإطارات ارتفع من 216.7 إلى 233.3ms. الملف الرئيسي من 324480 إلى 296322 بايت غير مضغوطة. نتائج محاكاة وليست ضمانًا على هاتف حقيقي. سجل الدمج وإجراءات GitHub وPages المرتبطة بالـSHA هما دليل التسليم العلني، وليس مجرد اجتياز البناء المحلي.

## جولة معرض الأعمال والفصول — بعد PR #6

- [x] تقديم الأعمال بعد الهيرو مباشرة، وLink Me أول نتيجة مرئية، بلقطة وسطر قيمة وزر تجربة؛ نقل الأرقام لأسفل.
- [x] تنظيم المحتوى بصريًا إلى شغلي/خبرتي/تواصل؛ الاحتفاظ بالأقسام والهوية والحركة، وإعطاء أعمال/عنّي/تواصل أولوية على أدوات الموبايل، باللغتين والثيمين.
- [x] شرح قرار موثّق وسببه مع لقطة حقيقية لكل دراسة من الثلاث، دون صناعة مقاييس أو ادعاءات؛ توحيد القراءة في الصفحة والنافذة.
- [x] مشاركة الفلتر عبر رابط، والرجوع من الدراسة إلى نفس الفلتر والكارت في الاتجاهين، مع عدم كسر البحث أو الروابط العميقة أو HTML المتاح دون جافاسكربت. اختبار ثم دمج source وتحقق Pages.

دليل التحقق: بناء TypeScript/Vite وثماني صفحات ثابتة، واختبارات العربية والإنجليزية على عرض 360/390 بكسل. فُتح تصنيف الألعاب من رابط منسوخ في سياق جديد، ثم اختُبر رجوع المتصفح ورابط الدراسة وتبديل لغتها، مع اختبار مستقل دون تخزين الجلسة. نجحت تجربة النقر والكتابة قبل اكتمال التحميل، وبقيت روابط الدراسات متاحة حين تعطّل JavaScript. حركة السماء تظل في المقدمة وتتوقف عن الرسم أثناء قراءة الفصول. نتائج القياس المقارن وحدوده في `research/chapters-gallery-comparison.json`.

## قراءة المشاريع والتواصل من الدراسة — بعد PR #7

- [x] صور مقروءة للثلاثة على الموبايل، ومنها الصلاة القادمة في الفردوس؛ موبايل/ديسكتوب وتكبير قابل للوصول عند الطلب بدون تحميل العرضين أوليًا أو تشغيل فيديو آلي.
- [x] بداية الدراسات الثلاث والنافذة بخلاصة موثقة باللغتين: ما بنيت، سبب الاختيار، وما يمكن تجربته، قبل تفاصيل التنفيذ.
- [x] نهايتان واضحتان لكل دراسة: التواصل لمشروع مشابه بنوع مُسبق قابل للتعديل وبدون إرسال آلي، أو الرجوع لنفس الكارت والفلتر والبحث.
- [x] عرض النتائج مع كل حرف، تأخير عنوان الصفحة وحده، مشاركة أحدث نص فورًا، حفظ السجل واللغة والعودة وإعادة قياس البحث أمام النسخة المنشورة.

دليل التحقق: ثمانية مسارات مبنيّة، واختبارات لقطة واحدة قبل التبديل ثم التكبير والتركيز داخل الصفحة والنافذة. جرى تتبّع الدعوات الثلاث إلى النموذج دون إرسال، وتأكيد مشاركة البحث والتحول بين اللغتين والرجوع إلى الكارت. شروط وقياسات المقارنة في `research/case-reader-comparison.json`.

## النظرة السريعة والأدلة والسيرة — بعد PR #8

- [x] نافذة سريعة بلقطة وسطر دور وإجراء تجربة وإجراء دراسة عند توفرهما، بدون تكرار الدراسة أو اختراع روابط، مع الحفاظ على سجل المتصفح والعودة لنفس الفلتر والكارت.
- [x] قائمة مهارة ← تطبيق حقيقي ← رابط إلى الدليل المحدد، بدون تكرار بطاقات مشاريع أو ادعاءات غير مثبتة، باللغتين.
- [x] اختيار واحد للتخصص واللغة (تبدأ بلغة الصفحة) ورابط PDF واضح؛ سهولة وصول للموبايل والكيبورد وتوفر ملفات السيرة الست حتى بدون جافاسكربت.
- [x] معاينة فيديو صامتة باختيار الزائر ثم الخطوة التالية مباشرة في الدراسات الست، مع بقاء نصوص التسجيل في ملفات المصدر لا في واجهة الزائر.

التحقق: اختبار متصفح بالعربية على عرض 390 وبالإنجليزية على 1280، مع الكيبورد والرجوع لنفس الكارت والبحث والفلتر، ثم فتح الأدلة وفحص كل اختيارات PDF مع وبدون JavaScript. فحص البناء يتحقّق من الدراسـات الست: مساري الترجمة، والفيديو اليدوي قبل التواصل والرجوع، وعدم نشر مسودات التسجيل. المقارنة المحلية في `research/quick-look-comparison.json`.

## الوصول للسيرة والبحث والقراءة والأدوات — بعد PR #9

- [x] كل مداخل السيرة تفتح منتقي التخصص واللغة نفسه، وتظل الملفات الست متاحة.
- [x] البحث يفهم اختلاف المسافات وأسماء التقنيات بالعربية والإنجليزية، مع استجابة فورية وقياس قبل/بعد.
- [x] تغيير لغة الدراسة يحافظ على فقرة القراءة وسياق المعرض.
- [x] عرض تقنيتين لكل مجموعة أدوات على الموبايل، والباقي عند الطلب، دون تقليل محتوى الديسكتوب.

اختُبرت مداخل السيرة على الهاتف والديسكتوب، والتنزيل المقصود بعد اختيار التخصص واللغة، وبقاء الستة متاحين بدون JavaScript. اختبارات المتصفح تتحقق من الأدوات المرئية قبل الفتح وبعده، ومن البحث الجزئي والمرادفات والرابط القابل للنسخ، ومن الترجمة قبل التمرير وبعده مع سياق المعرض. قياسات البحث المحلية وشروطها في `research/bilingual-search-comparison.json`.

## حماية الاسم من ترجمة المتصفح — بعد PR #10

- [x] الاسم العربي والإنجليزي يظهران صحيحين دون تجزئة قابلة للترجمة، مع الحفاظ على الحركة واسم قابل للوصول والنسخ.
- [x] حماية العلامة وزر تغيير اللغة من الترجمة الخارجية، دون منع ترجمة محتوى الصفحة.
- [x] اختبار اللغتين والديسكتوب والموبايل والحركة الكاملة والمخففة والتبديل والروابط، وتجهيز التعديل لمسار الدمج والنشر على GitHub Pages.

الاسم محمي بحدود HTML محلية مع مساحة حقيقية بين الكلمتين، دون تغيير رسم الحروف اللاتينية أو اتصال الكلمات العربية. تُحمى العلامة والصورة وأسماء المشاريع ومفاتيح اللغة دون منع ترجمة بقية الصفحة. اختيار اللغة يفتح HTML الأصلي مع حفظ البحث وهاش القسم، وتُغلق قائمة الهاتف ويُفك قفلها بعد الاختيار.

نجحت TypeScript والبناء والمسارات الثمانية والفحوص الدائمة للاسم، وChromium EN/AR على 1454 و390 مع Full وتقليل الحركة، ونسخ الاسم والتبديل المتكرر وسياق البحث وتفضيل اللغة وتعطّل التخزين ونسخة الاسم بلا JavaScript. المحاكاة المحلية لترجمة DOM كشفت #418 في الأقسام المؤجلة قبل تعديل التنقّل، ثم نجحت دون أخطاء بعد فتح الصفحة الأصلية؛ ليست تجربة فعلية لخدمة ترجمة Chrome. الأدلة في `research/identity-translation-baseline.json` و`research/identity-translation-browser.json`. نجحت فحوص السيرة والبحث والأدوات والقراءة والنظرة السريعة واللوجو والحركة وSSR.

اكتمال التسليم مشروط بدمج المصدر ومتابعة بناء main ونشر GitHub Pages والتحقق من الملفات الحية؛ نجاح هذه الاختبارات وحده ليس إعلان نشر.
