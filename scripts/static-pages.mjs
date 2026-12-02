import { renderResponsiveImageViewer, imageViewerScriptTag } from "./image-viewer.mjs";
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[char]));

const safeJsonLd = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
const absolute = (origin, path) => `${origin.replace(/\/$/, "")}/${String(path).replace(/^\//, "")}`;
const prefixAsset = (prefix, path) => `${prefix}${String(path).replace(/^\//, "")}`;
const langValue = (value, lang) => value?.[lang] ?? "";
const personEntity = (site) => ({
  "@type": "Person",
  name: "Walid Sayed",
  alternateName: ["Walid Sayed Yaseen Ibrahim", "وليد سيد", "وليد سيد ياسين إبراهيم"],
  jobTitle: "Full-stack & Mobile Developer",
  image: absolute(site.origin, "img/walid.webp"),
  email: "mailto:walidelsayedgemini@gmail.com",
  address: { "@type": "PostalAddress", addressLocality: "Alexandria", addressCountry: "EG" },
  knowsLanguage: ["ar", "en"],
  url: site.origin,
  sameAs: ["https://github.com/walidelsayedgemini-dev", "https://www.facebook.com/share/14vqUP418Fi/"],
});

export const featuredIds = ["linkme", "firdaws", "lastthread"];

export const homeRoutes = [
  { path: "/", lang: "en", title: "Walid Sayed — Full-stack, Web & Mobile Developer" },
  { path: "/ar/", lang: "ar", title: "وليد سيد — مطوّر ويب وموبايل وألعاب | دراسات حالة" },
];

export function projectPath(id, lang = "en") {
  return `/${lang === "ar" ? "ar/" : ""}projects/${id}/`;
}

function homeHead(site, lang) {
  const { origin, home } = site;
  const route = lang === "ar" ? "/ar/" : "/";
  const title = home[lang].title;
  const description = home[lang].description;
  const keywords = lang === "ar"
    ? "وليد سيد, مطور ويب, مطور تطبيقات موبايل, مطور ألعاب, React, TypeScript, Flutter, الإسكندرية"
    : "Walid Sayed, full-stack developer, web developer, mobile developer, game developer, React, TypeScript, Flutter";
  const canonical = absolute(origin, route);
  const image = absolute(origin, "og.png");
  const locale = lang === "ar" ? "ar_EG" : "en_US";
  const alternates = [
    `<link rel="alternate" hreflang="en" href="${absolute(origin, "/")}">`,
    `<link rel="alternate" hreflang="ar" href="${absolute(origin, "/ar/")}">`,
    `<link rel="alternate" hreflang="x-default" href="${absolute(origin, "/")}">`,
  ].join("\n    ");
  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: canonical,
    inLanguage: lang,
    mainEntity: personEntity(site),
  };
  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="author" content="Walid Sayed">
    <meta name="robots" content="index,follow,max-image-preview:large">
    <link rel="canonical" href="${canonical}">
    ${alternates}
    <meta name="keywords" content="${escapeHtml(keywords)}">
    <meta property="og:type" content="profile">
    <meta property="profile:first_name" content="Walid">
    <meta property="profile:last_name" content="Sayed">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:site_name" content="Walid Sayed">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Walid Sayed — Full-stack & Mobile Developer">
    <meta property="og:locale" content="${locale}">
    <meta property="og:locale:alternate" content="${lang === "ar" ? "en_US" : "ar_EG"}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${image}">
    <script type="application/ld+json">${safeJsonLd(profile)}</script>`;
}

function homeBody(site, lang, data, assetPrefix) {
  const { projects, skills, profile } = data;
  const isAr = lang === "ar";
  const content = isAr ? {
    skip: "انتقل إلى المحتوى",
    work: "الأعمال", skills: "المهارات", about: "نبذة", contact: "تواصل",
    available: "متاح للعمل بدوام كامل ومشاريع حرة · الإسكندرية، مصر",
    intro: "أحوّل الأفكار لتطبيقات ويب وموبايل وتجارب تفاعلية — من الواجهة لحد الإطلاق، باهتمام حقيقي بالعربية والإنجليزية.",
    selected: "أبرز الأعمال", skillsTitle: "المهارات والأدوات", aboutTitle: "مطوّر بوضوح المعلّم.",
    aboutText: "أنا وليد سيد، مطوّر Full-stack وموبايل من الإسكندرية، مصر، وأعمل أيضًا معلّمًا لمادة ICT في Alex Dream Language School.",
    contactTitle: "تواصل معي", contactText: "متاح لوظائف بدوام كامل وعقود ومشاريع حرة. البريد الإلكتروني أسرع وسيلة للتواصل.",
    caseStudy: "دراسة الحالة", demo: "جرّب المشروع", source: "المصدر", cv: "حمّل السيرة الذاتية",
    switch: "English", brand: "وليد سيد — مطوّر ويب وموبايل",
  } : {
    skip: "Skip to content",
    work: "Work", skills: "Skills", about: "About", contact: "Contact",
    available: "Open to full-time & freelance roles · Alexandria, Egypt",
    intro: "I turn ideas into web apps, mobile products and interactive experiences — from the interface to release, with Arabic and English built in.",
    selected: "Selected work", skillsTitle: "Skills & tools", aboutTitle: "A developer with a teacher’s clarity.",
    aboutText: "I’m Walid Sayed, a full-stack and mobile developer based in Alexandria, Egypt, and an ICT teacher at Alex Dream Language School.",
    contactTitle: "Let’s talk", contactText: "Open to full-time positions, contract work and freelance projects. Email is the fastest way to reach me.",
    caseStudy: "Case study", demo: "Live demo", source: "Source", cv: "Download CV",
    switch: "العربية", brand: "Walid Sayed — Web & Mobile Developer",
  };
  const targetLang = isAr ? "en" : "ar";
  const activeProjects = featuredIds.map((id) => projects.find((project) => project.id === id)).filter(Boolean);
  const projectCards = activeProjects.map((project) => {
    const cover = prefixAsset(assetPrefix, project.cover);
    const story = projectPath(project.id, lang);
    const role = langValue(project.role, lang);
    const externalLinks = [
      project.live ? `<a href="${escapeHtml(project.live)}" target="_blank" rel="noopener noreferrer">${escapeHtml(content.demo)}</a>` : "",
      !project.private && project.repositoryUrl ? `<a href="${escapeHtml(project.repositoryUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(content.source)}</a>` : "",
    ].filter(Boolean).join(" · ");
    return `<article class="static-project-card" id="project-${escapeHtml(project.id)}">
      <a class="static-project-cover" href="${story}"><img src="${escapeHtml(cover)}" alt="${escapeHtml(`${langValue(project.name, lang)} — project cover`)}" width="1280" height="800" loading="lazy"></a>
      <div class="static-project-copy"><p class="static-kicker">${escapeHtml(langValue(project.kind, lang))}</p>
        <h3><a href="${story}">${escapeHtml(langValue(project.name, lang))}</a></h3>
        <p>${escapeHtml(langValue(project.desc, lang))}</p>
        ${role ? `<p class="static-role"><strong>${isAr ? "الدور" : "Role"}:</strong> ${escapeHtml(role)}</p>` : ""}
        <p class="static-links"><a href="${story}">${escapeHtml(content.caseStudy)} <span aria-hidden="true">→</span></a>${externalLinks ? ` <span aria-hidden="true">·</span> ${externalLinks}` : ""}</p>
      </div>
    </article>`;
  }).join("\n");
  const skillItems = [...new Set(skills.flatMap((group) => group.items))].slice(0, 20)
    .map((skill) => `<li>${escapeHtml(skill)}</li>`).join("\n");
  const logo = prefixAsset(assetPrefix, "walid-logo.svg");
  const portrait = prefixAsset(assetPrefix, "img/walid.webp");
  const cv = prefixAsset(assetPrefix, `cv/Walid-Sayed-CV-${isAr ? "AR" : "EN"}.pdf`);
  const logoLink = isAr ? "/ar/" : "/";
  const cvDownloads = (data.cvTracks || []).map((track) => `<article><h3>${escapeHtml(langValue(track.label, lang))}</h3><p class="static-links">${["en", "ar"].map((cvLang) => `<a href="${escapeHtml(prefixAsset(assetPrefix, track.files[cvLang]))}" download lang="${cvLang}" aria-label="${escapeHtml(`${langValue(track.label, lang)} — ${cvLang === "ar" ? "PDF بالعربية" : "English PDF"}`)}">${cvLang === "ar" ? "PDF بالعربية" : "English PDF"}</a>`).join(" · ")}</p></article>`).join("");
  return `<a class="static-skip" href="#main">${escapeHtml(content.skip)}</a>
  <header class="static-header">
    <a class="static-brand" href="${logoLink}" aria-label="${escapeHtml(content.brand)}"><img src="${escapeHtml(logo)}" width="42" height="42" alt=""><span>${escapeHtml(content.brand)}</span></a>
    <nav aria-label="${isAr ? "التنقل الرئيسي" : "Main navigation"}">
      <a href="#work">${escapeHtml(content.work)}</a><a href="#skills">${escapeHtml(content.skills)}</a><a href="#about">${escapeHtml(content.about)}</a><a href="#contact">${escapeHtml(content.contact)}</a>
      <a class="static-language" href="${targetLang === "ar" ? "/ar/" : "/"}" lang="${targetLang}" hreflang="${targetLang}">${escapeHtml(content.switch)}</a>
    </nav>
  </header>
  <main id="main" tabindex="-1">
    <section class="static-hero" aria-labelledby="home-title">
      <div class="static-hero-copy"><p class="static-kicker">${escapeHtml(content.available)}</p><h1 id="home-title">Walid Sayed</h1>
        <p class="static-lead">${escapeHtml(content.intro)}</p>
        <p class="static-actions"><a class="static-button" href="#work">${escapeHtml(content.selected)}</a><a class="static-button static-button-quiet" href="#contact">${escapeHtml(content.contact)}</a><a class="static-text-link" href="${escapeHtml(cv)}">${escapeHtml(content.cv)}</a></p>
      </div>
      <figure class="static-portrait"><img src="${escapeHtml(portrait)}" width="460" height="460" fetchpriority="high" alt="Walid Sayed"></figure>
    </section>
    <section class="static-section" id="work" aria-labelledby="work-title"><p class="static-kicker">${escapeHtml(content.work)}</p><h2 id="work-title">${escapeHtml(content.selected)}</h2><div class="static-project-list">${projectCards}</div></section>
    <section class="static-section" id="skills" aria-labelledby="skills-title"><p class="static-kicker">${escapeHtml(content.skills)}</p><h2 id="skills-title">${escapeHtml(content.skillsTitle)}</h2><ul class="static-skills">${skillItems}</ul></section>
    <section class="static-section static-about" id="about" aria-labelledby="about-title"><p class="static-kicker">${escapeHtml(content.about)}</p><h2 id="about-title">${escapeHtml(content.aboutTitle)}</h2><p>${escapeHtml(content.aboutText)}</p><p>${escapeHtml(profile.location || "Alexandria, Egypt")} · ${escapeHtml(profile.bio || "")}</p></section>
    <section class="static-section" id="contact" aria-labelledby="contact-title"><p class="static-kicker">${escapeHtml(content.contact)}</p><h2 id="contact-title">${escapeHtml(content.contactTitle)}</h2><p>${escapeHtml(content.contactText)}</p><p class="static-links"><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a> · <a href="${escapeHtml(profile.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a></p>${cvDownloads ? `<h3>${isAr ? "سير ذاتية حسب التخصص" : "Role-focused CVs"}</h3><div class="static-cv-tracks">${cvDownloads}</div>` : ""}</section>
  </main>
  <footer class="static-footer"><a href="#main">${escapeHtml(content.brand)}</a> · ${escapeHtml(profile.location || "Alexandria, Egypt")}</footer>`;
}

function storyHead(site, project, lang, study) {
  const { origin } = site;
  const route = projectPath(project.id, lang);
  const canonical = absolute(origin, route);
  const title = lang === "ar"
    ? `${langValue(project.name, lang)} — دراسة حالة | وليد سيد`
    : `${langValue(project.name, lang)} — Case Study | Walid Sayed`;
  const rawDescription = `${langValue(project.kind, lang)}. ${langValue(study.challenge, lang)} ${langValue(study.outcome, lang)}`.replace(/\s+/g, " ").trim();
  const description = rawDescription.length > 158 ? `${rawDescription.slice(0, 155).trimEnd()}…` : rawDescription;
  const keywords = [...new Set([langValue(project.name, lang), langValue(project.kind, lang), ...project.tags])].slice(0, 8).join(", ");
  const image = absolute(origin, project.cover);
  const locale = lang === "ar" ? "ar_EG" : "en_US";
  const links = `<link rel="alternate" hreflang="en" href="${absolute(origin, projectPath(project.id, "en"))}">
    <link rel="alternate" hreflang="ar" href="${absolute(origin, projectPath(project.id, "ar"))}">
    <link rel="alternate" hreflang="x-default" href="${absolute(origin, projectPath(project.id, "en"))}">`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: langValue(project.name, lang),
    headline: title,
    description: rawDescription,
    url: canonical,
    image,
    inLanguage: lang,
    genre: langValue(project.kind, lang),
    keywords: project.tags,
    creator: personEntity(site),
    author: personEntity(site),
  };
  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="author" content="Walid Sayed">
    <meta name="robots" content="index,follow,max-image-preview:large">
    <link rel="canonical" href="${canonical}">
    ${links}
    <meta name="keywords" content="${escapeHtml(keywords)}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:site_name" content="Walid Sayed">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:alt" content="${escapeHtml(`${langValue(project.name, lang)} project cover`)}">
    <meta property="og:locale" content="${locale}">
    <meta property="og:locale:alternate" content="${lang === "ar" ? "en_US" : "ar_EG"}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${image}">
    <script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`;
}

function storyBody(site, project, lang, study, data, assetPrefix) {
  const isAr = lang === "ar";
  const labels = isAr ? {
    home: "رجوع للمشروع", language: "English", role: "الدور", challenge: "التحدي", approach: "النهج والتنفيذ", decisions: "قرارات التصميم", rationale: "السبب", outcome: "ما تم تسليمه", evidence: "تفاصيل قابلة للتحقق", video: "معاينة فيديو مسجّلة", demo: "فتح التجربة الحية", source: "مستودع المصدر", back: "رجوع للمشروع", switch: "English",
  } : {
    home: "Back to project", language: "العربية", role: "My role", challenge: "The challenge", approach: "Approach & implementation", decisions: "Design decisions", rationale: "Rationale", outcome: "Delivered outcome", evidence: "Verifiable project details", video: "Recorded video preview", demo: "Open the live project", source: "Source repository", back: "Back to project", switch: "العربية",
  };
  const name = langValue(project.name, lang);
  const role = langValue(project.role, lang);
  const base = assetPrefix;
  const cover = prefixAsset(base, project.cover);
  const homeRoute = isAr ? "/ar/" : "/";
  const galleryReturn = `${homeRoute}#project-${project.id}`;
  const preview = data.previews[project.id];
  const tour = data.tours?.[project.id];
  const tourText = tour ? `<p>${escapeHtml(langValue(tour.cues[0].text, lang))} ${escapeHtml(isAr ? "المزايا موضّحة في النص؛ اللقطة ليست شرحًا كاملًا." : "Features are described in text; the clip is not a full demonstration.")}</p>
    <details class="story-script"><summary>${escapeHtml(isAr ? "نص تعليق جاهز للتسجيل — نحو ٣٠ ثانية" : "Narration draft to record — about 30 seconds")}</summary>
      <p>${escapeHtml(isAr ? "مسوّدة مقترحة لوليد، وليست تفريغًا لتسجيل. إضافة صوته الحقيقي تنتظر تسجيلًا منه. العروض الحالية صامتة ومدتها ٧–٨ ثوانٍ، ولا تُعد المسوّدة متزامنة معها." : "A suggested draft for Walid, not a recording transcript. His authentic voice-over awaits his recording. The current clips are silent and 7–8 seconds long; this draft is not synchronized to them.")}</p>
      <p>${escapeHtml(langValue(tour.narration, lang))}</p><a href="${escapeHtml(prefixAsset(base, `tours/project-scripts-${lang.toUpperCase()}.md`))}" download>${escapeHtml(isAr ? "حمّل نصوص التسجيل العربية" : "Download English recording scripts")}</a></details>` : "";
  const approach = study.approach.map((point) => `<li>${escapeHtml(langValue(point, lang))}</li>`).join("\n");
  const decisions = study.decisions.map((item) => `<li><h3>${escapeHtml(langValue(item.title, lang))}</h3><p><strong>${escapeHtml(labels.rationale)}:</strong> ${escapeHtml(langValue(item.rationale, lang))}</p></li>`).join("\n");
  const evidence = study.evidence.map((item) => `<li><h3>${escapeHtml(langValue(item.label, lang))}</h3><p>${escapeHtml(langValue(item.detail, lang))}</p></li>`).join("\n");
  const projectHighlights = (data.highlights?.[project.id] || []).map((item) => `<li>${escapeHtml(langValue(item, lang))}</li>`).join("\n");
  const publicSource = !project.private && project.repositoryUrl
    ? `<a class="story-button story-button-quiet" href="${escapeHtml(project.repositoryUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels.source)} <span aria-hidden="true">↗</span></a>`
    : "";
  const otherLang = isAr ? "en" : "ar";
  const otherLangText = isAr ? "English" : "العربية";
  const storyCss = prefixAsset(base, "story.css");
  const logo = prefixAsset(base, "walid-logo.svg");
  const features = project.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("");
  const decisionFigure = study.decisionFigure;
  const viewer = renderResponsiveImageViewer({
    desktopSrc: prefixAsset(base, decisionFigure.src), mobileSrc: prefixAsset(base, project.shotM),
    alt: langValue(decisionFigure.sharedAlt, lang), caption: langValue(decisionFigure.sharedCaption, lang), title: name,
    desktopLabel: isAr ? "كمبيوتر" : "Desktop", mobileLabel: isAr ? "موبايل" : "Mobile", modeLabel: isAr ? "منظور الصورة" : "Screenshot view",
    desktopLinkLabel: isAr ? "افتح لقطة الكمبيوتر" : "Open desktop screenshot", mobileLinkLabel: isAr ? "افتح لقطة الموبايل" : "Open mobile screenshot",
    zoomLabel: isAr ? "كبّر اللقطة" : "Enlarge screenshot", closeLabel: isAr ? "اقفل الصورة" : "Close image",
    zoomInLabel: isAr ? "تكبير" : "Zoom in", zoomOutLabel: isAr ? "تصغير" : "Zoom out", resetLabel: isAr ? "الحجم الأصلي" : "Reset zoom",
    className: "story-product-screen",
  });
  return `<!doctype html>
<html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#0b0e13">
    <link rel="icon" type="image/svg+xml" href="${escapeHtml(prefixAsset(base, "favicon.svg"))}">
    <link rel="stylesheet" href="${escapeHtml(storyCss)}">
    <link rel="stylesheet" href="${escapeHtml(prefixAsset(base, "case-reading.css"))}">
    <link rel="stylesheet" href="${escapeHtml(prefixAsset(base, "image-viewer.css"))}">
    ${imageViewerScriptTag(base)}
    <script defer src="/gallery-return.js"></script>
    <meta name="static-story-page" content="true">
    __STORY_HEAD__
  </head>
  <body class="story-page">
    <a class="story-skip" href="#story-main">${escapeHtml(isAr ? "انتقل إلى المحتوى" : "Skip to content")}</a>
    <header class="story-header">
      <a class="story-brand" href="${escapeHtml(galleryReturn)}" data-gallery-return aria-label="${escapeHtml(labels.home)}"><img src="${escapeHtml(logo)}" width="40" height="40" alt=""><span>Walid Sayed</span></a>
      <nav aria-label="${escapeHtml(isAr ? "التنقل الرئيسي" : "Main navigation")}">
        <a href="${escapeHtml(galleryReturn)}" data-gallery-return>${escapeHtml(labels.home)}</a>
        <a href="${projectPath(project.id, otherLang)}" data-story-language="${otherLang}" lang="${otherLang}" hreflang="${otherLang}">${escapeHtml(otherLangText)}</a>
      </nav>
    </header>
    <main id="story-main" class="story-main" tabindex="-1">
      <section class="story-hero" aria-labelledby="story-title">
        <div class="story-heading"><p class="story-eyebrow">${escapeHtml(langValue(project.kind, lang))} · ${escapeHtml(isAr ? "دراسة حالة" : "Case study")}</p>
          <h1 id="story-title">${escapeHtml(name)}</h1>
          ${data.overviewHtml}
          <p class="story-role"><strong>${escapeHtml(labels.role)}:</strong> ${escapeHtml(role)}</p>
          ${publicSource ? `<div class="story-actions">${publicSource}</div>` : ""}
          <ul class="story-tags" aria-label="${escapeHtml(isAr ? "التقنيات المستخدمة" : "Technologies used")}">${features}</ul>
        </div>
        <figure class="story-cover"><img src="${escapeHtml(cover)}" width="1280" height="800" alt="${escapeHtml(`${name} — ${isAr ? "غلاف المشروع" : "project cover"}`)}" fetchpriority="high"></figure>
      </section>
      <section class="story-section story-decisions" aria-labelledby="decisions-title"><h2 id="decisions-title">${escapeHtml(labels.decisions)}</h2><div class="story-decision-grid">${viewer}<ol class="story-decision-list">${decisions}</ol></div></section>
      <section class="story-section" aria-labelledby="challenge-title"><h2 id="challenge-title">${escapeHtml(labels.challenge)}</h2><p>${escapeHtml(langValue(study.challenge, lang))}</p></section>
      <section class="story-section" aria-labelledby="approach-title"><h2 id="approach-title">${escapeHtml(labels.approach)}</h2><ol class="story-approach">${approach}</ol></section>
      <section class="story-section story-outcome" aria-labelledby="outcome-title"><h2 id="outcome-title">${escapeHtml(labels.outcome)}</h2><p>${escapeHtml(langValue(study.outcome, lang))}</p></section>
      <section class="story-section" aria-labelledby="evidence-title"><h2 id="evidence-title">${escapeHtml(labels.evidence)}</h2><ul class="story-evidence">${evidence}</ul></section>
      ${projectHighlights ? `<section class="story-section" aria-labelledby="features-title"><h2 id="features-title">${escapeHtml(isAr ? "مزايا وحقائق من المشروع" : "Project features & facts")}</h2><ul class="story-approach">${projectHighlights}</ul></section>` : ""}
      ${preview ? `<section class="story-section" aria-labelledby="video-title"><h2 id="video-title">${escapeHtml(labels.video)}</h2><p>${escapeHtml(isAr ? "معاينة صامتة من المنتج. التشغيل باختيارك." : "Silent product footage. Play when you choose.")}</p><video controls preload="none" playsinline poster="${escapeHtml(cover)}" width="800" height="500" aria-label="${escapeHtml(`${name} — ${labels.video}`)}"><source src="${escapeHtml(prefixAsset(base, preview))}" type="video/mp4"><track kind="captions" src="${escapeHtml(prefixAsset(base, `tours/${project.id}-ar.vtt`))}" srclang="ar" label="العربية"${isAr ? " default" : ""}><track kind="captions" src="${escapeHtml(prefixAsset(base, `tours/${project.id}-en.vtt`))}" srclang="en" label="English"${!isAr ? " default" : ""}>${escapeHtml(isAr ? "المتصفح لا يدعم تشغيل الفيديو." : "Your browser does not support video playback.")}</video>${tourText}</section>` : ""}
      ${data.nextStepsHtml}
    </main>
    <footer class="story-footer"><a href="${escapeHtml(galleryReturn)}" data-gallery-return aria-label="${escapeHtml(labels.home)}"><img src="${escapeHtml(logo)}" width="30" height="30" alt=""> Walid Sayed</a><span>${escapeHtml(site.location)}</span></footer>
  </body>
</html>`;
}

export function renderStoryDocument(site, project, lang, study, data, assetPrefix = "../../") {
  return storyBody(site, project, lang, study, data, assetPrefix)
    .replace("__STORY_HEAD__", storyHead(site, project, lang, study));
}

export function renderHomeDocument(template, site, lang, data, assetPrefix = "./", markup) {
  // Story styles belong to the static fallback/story pages, not to the complete
  // React prerender. Loading them here caused an unnecessary late style pass.
  const hasReactMarkup = typeof markup === "string" && markup.trim().length > 0;
  const homeTemplate = !hasReactMarkup ? template : template
    .replace(/\s*<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="[./]*story\.css")[^>]*>/g, "")
    .replace(/\s*<noscript>\s*<\/noscript>/g, "");
  const html = homeTemplate
    .replace(/<!--STATIC_SEO_HEAD_START-->[\s\S]*?<!--STATIC_SEO_HEAD_END-->/, homeHead(site, lang))
    .replace("<!--STATIC_HOME_BODY-->", hasReactMarkup ? markup : homeBody(site, lang, data, assetPrefix))
    .replace(/<html lang="[^"]*" dir="[^"]*">/, `<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">`);
  if (html.includes("<!--STATIC_HOME_BODY-->") || html.includes("STATIC_SEO_HEAD_START")) {
    throw new Error("Home HTML template is missing its static SEO placeholders.");
  }
  return html;
}

export function renderStoryShell(site, routeData) {
  const lang = routeData.lang;
  const canonical = absolute(site.origin, routeData.path);
  const title = lang === "ar" ? "الصفحة غير موجودة | وليد سيد" : "Page not found | Walid Sayed";
  const text = lang === "ar" ? "لم نعثر على الصفحة المطلوبة." : "The requested page could not be found.";
  const home = lang === "ar" ? "/ar/" : "/";
  const direction = lang === "ar" ? "rtl" : "ltr";
  return `<!doctype html><html lang="${lang}" dir="${direction}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,follow"><title>${escapeHtml(title)}</title><link rel="canonical" href="${canonical}"><link rel="stylesheet" href="/story.css"></head><body class="story-page"><main class="story-error"><img src="/walid-logo.svg" width="48" height="48" alt=""><p class="story-eyebrow">404</p><h1>${escapeHtml(text)}</h1><a class="story-button" href="${home}">${escapeHtml(lang === "ar" ? "العودة إلى الصفحة الرئيسية" : "Back to home")}</a></main></body></html>`;
}

export function storyProjectDescription(site, project, lang, study) {
  return storyHead(site, project, lang, study);
}

export function sitemapXml(site) {
  const pages = [
    ...homeRoutes.map((route) => ({ path: route.path, alternate: route.lang === "ar" ? "/" : "/ar/" })),
    ...featuredIds.flatMap((id) => [
      { path: projectPath(id, "en"), alternate: projectPath(id, "ar") },
      { path: projectPath(id, "ar"), alternate: projectPath(id, "en") },
    ]),
  ];
  const urls = pages.map(({ path, alternate }) => {
    const loc = absolute(site.origin, path);
    const en = path.startsWith("/ar/") ? absolute(site.origin, alternate) : loc;
    const ar = path.startsWith("/ar/") ? loc : absolute(site.origin, alternate);
    return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtml(en)}" />\n    <xhtml:link rel="alternate" hreflang="ar" href="${escapeHtml(ar)}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(en)}" />\n  </url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

export { absolute, escapeHtml, homeBody, homeHead, storyHead };
