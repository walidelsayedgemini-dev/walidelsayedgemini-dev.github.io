// Generate the six bilingual, role-targeted CV HTML files from the site's verified data.
// Run from the project root with Vite's SSR loader, then run: python3 scripts/cv_pdf.py
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { cvProfiles, cvTracks, type CvLanguage } from "../src/data/cv";
import { extra } from "../src/data/extra";
import { highlights } from "../src/data/highlights";
import { featured, others, projects, skillGroups } from "../src/data/projects";

const ROOT = process.cwd();
const OUT = "/tmp";
const EMAIL = "walidelsayedgemini@gmail.com";
const SITE = "walidelsayedgemini-dev.github.io";
const GITHUB = "github.com/walidelsayedgemini-dev";
const PHOTO = `file://${resolve(ROOT, "public/img/walid.webp")}`;
const FONT_ROOT = resolve(ROOT, "node_modules/@fontsource-variable");

const copy = {
  en: {
    availability: "Alexandria, Egypt · Full-time · Contract · Freelance",
    contact: "Contact",
    skills: "Core skills",
    languages: "Languages",
    arabic: "Arabic — native",
    english: "English",
    profile: "Profile",
    experience: "Experience",
    projects: "Selected projects",
    developer: "Independent · product development",
    teacher: "Alex Dream Language School · Alexandria",
    developerNote: "Product work across UI, APIs, data, testing, CI/CD and deployment.",
    teacherNote: "Teach computing and digital skills through clear, practical lessons.",
    live: "Live demo ↗",
    email: "Email",
    portfolio: "Portfolio",
    github: "GitHub",
    location: "Location",
    alexandria: "Alexandria, Egypt",
  },
  ar: {
    availability: "الإسكندرية، مصر · دوام كامل · عقد · عمل حر",
    contact: "التواصل",
    skills: "المهارات الأساسية",
    languages: "اللغات",
    arabic: "العربية — اللغة الأم",
    english: "الإنجليزية",
    profile: "نبذة",
    experience: "الخبرة",
    projects: "مشاريع مختارة",
    developer: "مستقل · تطوير منتجات",
    teacher: "Alex Dream Language School · الإسكندرية",
    developerNote: "تطوير المنتجات من الواجهة وواجهات API والبيانات إلى الاختبار وCI/CD والنشر.",
    teacherNote: "تدريس الحاسب والمهارات الرقمية في دروس واضحة وعملية.",
    live: "عرض مباشر ↗",
    email: "البريد الإلكتروني",
    portfolio: "الموقع",
    github: "GitHub",
    location: "المدينة",
    alexandria: "الإسكندرية، مصر",
  },
} satisfies Record<CvLanguage, Record<string, string>>;

const font = (family: string, folder: string, file: string) =>
  `@font-face{font-family:"${family}";src:url("file://${join(FONT_ROOT, folder, "files", file)}") format("woff2");font-weight:100 900;font-style:normal}`;

const css = `
${font("Inter", "inter", "inter-latin-wght-normal.woff2")}
${font("Bricolage", "bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2")}
${font("ReadexArabic", "readex-pro", "readex-pro-arabic-wght-normal.woff2")}
${font("ReadexLatin", "readex-pro", "readex-pro-latin-wght-normal.woff2")}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:210mm;height:297mm}
body{display:grid;grid-template-columns:62mm 1fr;overflow:hidden;background:#fff;color:#242831;font:9.1pt/1.46 Inter,ReadexArabic,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body.ar{direction:rtl;font-family:ReadexArabic,ReadexLatin,sans-serif;font-size:8.9pt;line-height:1.62}
aside{position:relative;overflow:hidden;background:#0b0e13;color:#eeeae0;padding:9mm 6.4mm 8mm 7mm}
aside:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(1px 1px at 18% 12%,#fff9,transparent),radial-gradient(1px 1px at 76% 28%,#f3d99b99,transparent),radial-gradient(1.3px 1.3px at 38% 62%,#fff7,transparent),radial-gradient(1px 1px at 86% 84%,#fff7,transparent),radial-gradient(90mm 76mm at 100% 0%,#e8c6751c,transparent 70%)}
body.ar aside{padding:9mm 7mm 8mm 6.4mm}
.photo{position:relative;display:block;width:31mm;height:31mm;margin:0 auto 4mm;border-radius:50%;object-fit:cover;border:.55mm solid #e8c675;background:#11151c}
.brand{position:relative;color:#e8c675;text-align:center;font:600 7pt/1.2 Inter,sans-serif;letter-spacing:.2em;margin-bottom:5mm}
body.ar .brand{font-family:ReadexLatin,sans-serif;letter-spacing:0;font-size:7.5pt}
aside h2{position:relative;color:#e8c675;font:600 7pt/1.25 Inter,ReadexArabic,sans-serif;text-transform:uppercase;letter-spacing:.14em;margin:4.3mm 0 1.6mm}
body.ar aside h2{font-family:ReadexArabic,sans-serif;text-transform:none;letter-spacing:0;font-size:8.5pt}
.contact{position:relative;list-style:none}
.contact li{margin-bottom:1.7mm;overflow-wrap:anywhere;line-height:1.3}
.contact span{display:block;color:#9ea5b2;font:500 6pt/1.4 Inter,ReadexArabic,sans-serif;letter-spacing:.08em;text-transform:uppercase}
body.ar .contact span{font-family:ReadexArabic,sans-serif;letter-spacing:0;font-size:7.2pt}
.contact b{display:block;color:#f6f2e9;font-weight:500;font-size:7.4pt;line-height:1.35;overflow-wrap:anywhere}
.contact .ltr{font-family:Inter,sans-serif;font-size:6.8pt;text-align:left;direction:ltr;unicode-bidi:isolate}
.contact a{color:inherit;text-decoration:none}
.skill{position:relative;margin:0 0 2.25mm}
.skill b{display:block;color:#fff;font-weight:600;font-size:7.5pt;line-height:1.3;margin-bottom:.35mm}
.skill div{color:#c6cbd4;font-size:7.1pt;line-height:1.44}
body.ar .skill b{font-size:8pt}
body.ar .skill div{font-family:ReadexLatin,ReadexArabic,sans-serif;font-size:7.1pt;direction:ltr;text-align:right;unicode-bidi:plaintext}
.languages{position:relative;list-style:none;color:#dfe2e9;font-size:7.5pt}
.languages li{margin-bottom:.8mm}
main{min-width:0;padding:10mm 10mm 8mm 10mm;display:flex;flex-direction:column}
body.ar main{padding:10mm 10mm 8mm 10mm}
.eyebrow{color:#967331;font:600 6.4pt/1.2 Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;margin-bottom:2mm}
body.ar .eyebrow{font-family:ReadexArabic,sans-serif;letter-spacing:0;font-size:7.5pt}
h1{color:#0b0e13;font:700 24pt/.98 Bricolage,ReadexArabic,sans-serif;letter-spacing:-.025em}
body.ar h1{font:700 21pt/1.15 ReadexArabic,sans-serif;letter-spacing:0}
.role{color:#8b6729;font:600 12pt/1.25 Bricolage,ReadexArabic,sans-serif;margin-top:1.5mm}
body.ar .role{font-family:ReadexArabic,ReadexLatin,sans-serif;font-size:12pt}
.avail{color:#646a75;font-size:7.8pt;line-height:1.35;margin-top:1mm}
body.ar .avail{font-size:8pt}
section{margin-top:4.6mm}
section h2{display:flex;align-items:center;gap:2mm;color:#8b6729;font:700 7.5pt/1.2 Inter,sans-serif;text-transform:uppercase;letter-spacing:.15em;margin-bottom:1.7mm}
section h2:after{content:"";height:.25mm;background:#e6dcc5;flex:1}
body.ar section h2{font:700 9.4pt/1.2 ReadexArabic,sans-serif;text-transform:none;letter-spacing:0}
.summary{color:#30343c;font-size:9pt;line-height:1.5}
body.ar .summary{font-size:8.9pt;line-height:1.65}
.entry{margin-bottom:2mm;break-inside:avoid}
.entry-head{display:flex;justify-content:space-between;gap:3mm;align-items:baseline}
.entry-head b{color:#11151c;font-size:9pt;font-weight:650}
.entry-head span{color:#8b6729;font:500 7.2pt Inter,ReadexArabic,sans-serif;white-space:nowrap}
body.ar .entry-head span{font-family:ReadexArabic,sans-serif;font-size:7.7pt}
.entry-place{color:#626873;font-size:7.7pt;line-height:1.35;margin-top:.15mm}
.entry p{color:#414650;font-size:8pt;line-height:1.42;margin-top:.35mm}
body.ar .entry p{font-size:8.1pt;line-height:1.58}
.project{margin-bottom:2.25mm;padding-bottom:1.7mm;border-bottom:.2mm solid #eee8db;break-inside:avoid}
.project:last-child{border-bottom:0;margin-bottom:0}
.project-head{display:flex;justify-content:space-between;align-items:baseline;gap:2mm}
.project h3{color:#11151c;font-size:9.1pt;line-height:1.3;font-weight:700}
.project h3 small{color:#656b75;font-weight:400;font-size:7.7pt}
.live{flex:none;color:#806126;font:600 7pt Inter,ReadexArabic,sans-serif;text-decoration:none;border-bottom:.2mm solid #d8c38f}
body.ar .live{font-family:ReadexArabic,sans-serif;font-size:7.6pt}
.project-role{color:#646a75;font-size:7.2pt;line-height:1.4;margin:.35mm 0 .6mm}
.project-role .tech{font:500 6.8pt Inter,sans-serif;color:#8b6729;direction:ltr;unicode-bidi:isolate}
body.ar .project-role{font-size:7.3pt}
body.ar .project-role .tech{font-size:6.7pt;text-align:right}
.project ul{padding-inline-start:3.5mm;color:#30343c;font-size:8.1pt;line-height:1.45}
.project li::marker{color:#c39c50}
body.ar .project ul{font-size:8.1pt;line-height:1.57}
a{color:inherit}
`;

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const joinTags = (tags: string[]) => tags.slice(0, 5).join(" · ");
const highlightIndex: Record<string, Record<string, number>> = {
  fullstack: { linkme: 1, firdaws: 2, lastthread: 2 },
  mobile: { firdaws: 2, lastthread: 2, cheese: 3 },
  frontend: { linkme: 0, lastthread: 0, cheese: 0 },
};

function renderSkills(role: keyof typeof cvProfiles, lang: CvLanguage) {
  const profile = cvProfiles[role];
  return profile.skillGroupTitles
    .map((title) => skillGroups.find((group) => group.title.en === title))
    .filter((group): group is (typeof skillGroups)[number] => Boolean(group))
    .map((group) => `<div class="skill"><b>${escapeHtml(group.title[lang])}</b><div>${escapeHtml(group.items.join(" · "))}</div></div>`)
    .join("");
}

function renderProjects(role: keyof typeof cvProfiles, lang: CvLanguage) {
  const profile = cvProfiles[role];
  return profile.projectIds
    .map((id) => {
      const project = projects.find((item) => item.id === id);
      if (!project) return "";
      const highlight = highlights[id]?.[highlightIndex[role]?.[id] ?? 0]?.[lang];
      const live = project.live
        ? `<a class="live" href="${escapeHtml(project.live)}">${copy[lang].live}</a>`
        : "";
      const roleText = project.role?.[lang] ? `${escapeHtml(project.role[lang])} · ` : "";
      const tags = escapeHtml(joinTags(project.tags));
      return `<article class="project">
        <div class="project-head"><h3>${escapeHtml(project.name[lang])} <small>— ${escapeHtml(project.kind[lang])}</small></h3>${live}</div>
        <div class="project-role">${roleText}<span class="tech" dir="ltr">${tags}</span></div>
        ${highlight ? `<ul><li>${escapeHtml(highlight)}</li></ul>` : ""}
      </article>`;
    })
    .join("");
}

function renderPage(role: keyof typeof cvProfiles, lang: CvLanguage) {
  const t = copy[lang];
  const profile = cvProfiles[role];
  const developer = extra.experience[0];
  const teacher = extra.experience[1];
  const isArabic = lang === "ar";
  const direction = isArabic ? "rtl" : "ltr";
  const defaultCv = cvTracks.find((track) => track.id === role)?.files[lang];
  if (!defaultCv) throw new Error(`Missing CV path for ${role}/${lang}`);

  return `<!doctype html>
<html lang="${lang}" dir="${direction}">
<head><meta charset="utf-8"><title>Walid Sayed — ${escapeHtml(profile.title[lang])}</title><style>${css}</style></head>
<body class="${lang}" dir="${direction}">
  <aside>
    <img class="photo" src="${PHOTO}" alt="Walid Sayed">
    <div class="brand">WALID SAYED · ALEXANDRIA</div>
    <h2>${t.contact}</h2>
    <ul class="contact">
      <li><span>${t.email}</span><b class="ltr"><a href="mailto:${EMAIL}">${EMAIL}</a></b></li>
      <li><span>${t.portfolio}</span><b class="ltr"><a href="https://${SITE}/">${SITE}</a></b></li>
      <li><span>${t.github}</span><b class="ltr"><a href="https://${GITHUB}">${GITHUB}</a></b></li>
      <li><span>${t.location}</span><b>${t.alexandria}</b></li>
    </ul>
    <h2>${t.skills}</h2>
    ${renderSkills(role, lang)}
    <h2>${t.languages}</h2>
    <ul class="languages"><li>${t.arabic}</li><li>${t.english}</li></ul>
  </aside>
  <main>
    <div class="eyebrow">${isArabic ? "السيرة الذاتية" : "CURRICULUM VITAE"}</div>
    <h1>${isArabic ? "وليد سيد" : "Walid Sayed"}</h1>
    <div class="role">${escapeHtml(profile.title[lang])}</div>
    <div class="avail">${t.availability}</div>
    <section><h2>${t.profile}</h2><p class="summary">${escapeHtml(profile.summary[lang])}</p></section>
    <section><h2>${t.experience}</h2>
      ${developer ? `<article class="entry"><div class="entry-head"><b>${escapeHtml(developer.title[lang])}</b><span>${escapeHtml(developer.period[lang])}</span></div><div class="entry-place">${t.developer}</div><p>${t.developerNote}</p></article>` : ""}
      ${teacher ? `<article class="entry"><div class="entry-head"><b>${escapeHtml(teacher.title[lang])}</b><span>${escapeHtml(teacher.period[lang])}</span></div><div class="entry-place">${t.teacher}</div><p>${t.teacherNote}</p></article>` : ""}
    </section>
    <section><h2>${t.projects}</h2>${renderProjects(role, lang)}</section>
  </main>
</body></html>`;
}

/** Called by Vite's SSR module loader; no tsx runtime or browser is involved. */
export function generateCvHtml() {
  mkdirSync(join(ROOT, "public/cv"), { recursive: true });
  const manifest: { role: string; lang: CvLanguage; html: string; file: string }[] = [];
  for (const track of cvTracks) {
    for (const lang of ["en", "ar"] as const) {
      const html = renderPage(track.id, lang);
      const target = join(OUT, `walid-cv-${track.id}-${lang}.html`);
      writeFileSync(target, html, "utf8");
      manifest.push({ role: track.id, lang, html: target, file: track.files[lang] });
      console.log(`wrote ${target} → /${track.files[lang]}`);
    }
  }
  writeFileSync("/tmp/walid-cv-manifest.json", JSON.stringify(manifest, null, 2), "utf8");
  // Keep data imports explicit and verify both project groups are included in this build.
  if (featured.length + others.length !== projects.length) throw new Error("Project data is inconsistent");
}
