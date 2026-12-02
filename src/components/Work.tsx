import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ArrowUpRight, RotateCcw, Search, X } from "lucide-react";
import { useI18n, type Bi } from "../i18n";
import { projects, projectData, featured, others, type Project } from "../data/projects";
import { caseStudyPath } from "../data/case-studies";
import { asset } from "../lib/util";
import { ModuleBoundary, ModuleFailure } from "./ModuleBoundary";
import "./work-controls.css";
type WorkFilter = "all" | "live" | "web" | "mobile" | "games";
type DiscoveryCategory = Exclude<WorkFilter, "all">;

type IndexedProject = {
  p: Project;
  index: number;
  searchText: string;
  categories: Record<DiscoveryCategory, boolean>;
};

const workCopy = {
  searchLabel: { en: "Search all projects", ar: "ابحث في جميع المشاريع" },
  searchPlaceholder: { en: "Search names, descriptions, tags…", ar: "ابحث بالاسم أو الوصف أو الوسوم…" },
  clearSearch: { en: "Clear search", ar: "مسح البحث" },
  reset: { en: "Reset filters", ar: "إعادة ضبط عوامل التصفية" },
  filterLabel: { en: "Filter projects", ar: "تصفية المشاريع" },
  all: { en: "All", ar: "الكل" },
  live: { en: "Live", ar: "مباشر" },
  web: { en: "Web", ar: "ويب" },
  mobile: { en: "Mobile", ar: "موبايل" },
  games: { en: "Games", ar: "ألعاب" },
  matches: { en: "Matching projects", ar: "المشاريع المطابقة" },
  emptyTitle: { en: "No projects found", ar: "لم يُعثر على مشاريع" },
  emptyText: { en: "Try another search or reset the filters to see every project.", ar: "جرّب بحثًا آخر أو أعد ضبط عوامل التصفية لعرض جميع المشاريع." },
  quickDetails: { en: "Quick details", ar: "تفاصيل سريعة" },
  readFullCase: { en: "Read full case study", ar: "اقرأ دراسة الحالة كاملة" },
} satisfies Record<string, Bi>;

const filterOptions: { key: WorkFilter; label: Bi }[] = [
  { key: "all", label: workCopy.all },
  { key: "live", label: workCopy.live },
  { key: "web", label: workCopy.web },
  { key: "mobile", label: workCopy.mobile },
  { key: "games", label: workCopy.games },
];

function normalizeSearch(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/\u0640/g, "")
    .toLocaleLowerCase()
    .trim();
}

function indexProjects(): IndexedProject[] {
  return projects.map((p, index) => {
    const bilingualMetadata = [
      p.name.en, p.name.ar, p.kind.en, p.kind.ar, p.desc.en, p.desc.ar,
      ...p.tags, p.platform?.en, p.platform?.ar,
    ].filter(Boolean).join(" ");
    const classificationMetadata = normalizeSearch(bilingualMetadata);
    const primaryKind = normalizeSearch(`${p.kind.en} ${p.kind.ar}`);

    // Classify only from repository/project metadata: a live URL, web-stack/platform terms,
    // mobile platform/packaging terms, and the primary project kind for game projects.
    return {
      p,
      index,
      searchText: normalizeSearch([
        p.name.en, p.name.ar, p.kind.en, p.kind.ar, p.desc.en, p.desc.ar, ...p.tags,
      ].join(" ")),
      categories: {
        live: Boolean(p.live),
        web: /\b(?:web|browser|pwa|vercel|github pages|react(?:\s*\d+)?|vite)\b/.test(classificationMetadata),
        mobile: /\b(?:android|flutter|capacitor|mobile)\b/.test(classificationMetadata),
        games: /\bgame(?:s)?\b/.test(primaryKind) || /لعب/u.test(primaryKind),
      },
    };
  });
}

// Scannable outcomes and responsibilities; full specifications remain in the study/dialog.
const summaries: Partial<Record<string, { outcome: Bi; role?: Bi }>> = {
  linkme: {
    outcome: { en: "Practise English with lessons in Egyptian Arabic and get immediate feedback on your pronunciation.", ar: "اتعلّم الإنجليزي بشرح بالمصري، وجرّب نطقك وخد ملاحظات فورية." },
    role: { en: "I built the learning experience, API and database, and deployed the platform.", ar: "صمّمت تجربة التعلّم، وبنيت الواجهة والخادم وقاعدة البيانات، ونشرت المنصة." },
  },
  firdaws: {
    outcome: { en: "Find prayer times, Qibla and daily readings in one app, with adhan reminders on Android.", ar: "اعرف مواقيت الصلاة واتجاه القبلة، واقرأ وردك في تطبيق واحد، مع تنبيه الأذان على أندرويد." },
    role: { en: "I built the Flutter app and its native Android prayer alerts.", ar: "طوّرت تطبيق Flutter وبرمجت تنبيهات الأذان الأصلية لأندرويد." },
  },
  cheese: { outcome: { en: "Pass one phone around and work out who ate the cheese, even without an internet connection.", ar: "مرّروا موبايل واحد بينكم واكتشفوا مين أكل الجبنة، حتى من غير نت." } },
  arcade: { outcome: { en: "Challenge a friend to ten offline games on one phone, from air hockey to a penalty shootout.", ar: "اتحدّى صاحبك في عشر ألعاب على نفس الموبايل من غير نت، من الهوكي لضربات الجزاء." } },
  ludo: { outcome: { en: "Pick an Egyptian character and play Ludo against opponents with three difficulty levels.", ar: "اختار شخصية مصرية والعب ليدو ضد الكمبيوتر على واحد من تلات مستويات صعوبة." } },
  crime: { outcome: { en: "Compare evidence and interrogation notes to find the killer in an offline social deduction game.", ar: "قارن الأدلة بمحاضر الاستجواب واكشف القاتل في لعبة استنتاج جماعية من غير نت." } },
  fit: { outcome: { en: "Follow a voice-guided workout offline and see which muscles each exercise works.", ar: "اتمرّن مع مدرّب صوتي من غير نت، وشوف كل تمرين بيشغّل أنهي عضلات." } },
  journal: { outcome: { en: "Record voice notes and revisit a month of moods in a private, offline journal.", ar: "سجّل يومياتك بصوتك وارجع لشهر كامل من تغيّرات مزاجك، في مفكرة خاصة من غير نت." } },
  lastthread: {
    outcome: { en: "Follow clues across Alexandria to solve your uncle’s disappearance in a mystery played entirely in Egyptian Arabic.", ar: "تتبّع الأدلة في إسكندرية عشان تحلّ لغز اختفاء خالك، في لعبة تحقيق بالمصري." },
    role: { en: "I wrote the story and built the game engine, sound and Android release.", ar: "كتبت القصة وطوّرت محرّك اللعبة والصوت وجهّزت نسخة أندرويد." },
  },
};

function ProjectImage({ p }: { p: Project }) {
  return <img className="gallery-shot" src={asset(p.shot ?? p.cover)} alt="" width={p.shot ? 1100 : 1280} height={p.shot ? 656 : 800} loading="lazy" decoding="async" />;
}

function ProjectSource({ p }: { p: Project }) {
  const { lang, t, pick } = useI18n();
  const repo = projectData(p);
  const label = repo.private ? (p.live ? (lang === "ar" ? "الكود خاص" : "Private source") : t("work.private")) : t("work.repo");
  if (repo.private && p.live) return <span className="gallery-source">{label}</span>;
  return <a className="gallery-source" href={repo.private ? "#contact" : repo.url} target={repo.private ? undefined : "_blank"} rel={repo.private ? undefined : "noreferrer"} aria-label={`${pick(p.name)} — ${label}`}>{label}</a>;
}

function Card({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  const { t, pick, lang } = useI18n();
  const summary = summaries[p.id];
  return (
    <article className="card" style={{ ["--c" as string]: p.color }} onClick={(e) => {
      if (!(e.target as HTMLElement).closest("a, button")) onOpen();
    }}>
      <div className="card-media">
        <ProjectImage p={p} />
        <span className="card-idx">{String(i + 1).padStart(2, "0")}</span>
      </div>
      <div className="card-body">
        <div className="card-kind">{pick(p.kind)}</div>
        <h3>{pick(p.name)}</h3>
        <p>{pick(summary?.outcome ?? p.desc)}</p>
        <div className="card-foot"><div className="card-links">
          {p.live && <a className="lnk main" href={p.live} target="_blank" rel="noreferrer">{t("work.live")} <ArrowUpRight /></a>}
          {p.role && <a className="lnk" href={caseStudyPath(p.id, lang)}>{pick(workCopy.readFullCase)}</a>}
          <button className={p.live ? "lnk" : "lnk main"} type="button" aria-haspopup="dialog" aria-label={`${pick(p.name)} — ${pick(workCopy.quickDetails)}`} onClick={onOpen}>{pick(workCopy.quickDetails)}</button>
          <ProjectSource p={p} />
        </div></div>
      </div>
    </article>
  );
}

function Case({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  const { t, pick, lang } = useI18n();
  const study = caseStudyPath(p.id, lang);
  const summary = summaries[p.id];
  const role = summary?.role ?? p.role;
  return (
    <article className={`case${i % 2 ? " flip" : ""}`} style={{ ["--c" as string]: p.color }}>
      <button className="case-media" type="button" onClick={onOpen} aria-haspopup="dialog" aria-label={`${pick(p.name)} — ${pick(workCopy.quickDetails)}`}>
        <ProjectImage p={p} />
        <span className="case-media__open" aria-hidden="true"><ArrowUpRight size={19} /></span>
      </button>
      <div className="case-body">
        <div className="case-top mono"><span>{String(i + 1).padStart(2, "0")}</span><i /><span>{pick(p.kind)}</span></div>
        <h3>{pick(p.name)}</h3>
        <p className="case-desc">{pick(summary?.outcome ?? p.desc)}</p>
        {role && <dl className="case-facts"><div><dt>{t("work.role")}</dt><dd>{pick(role)}</dd></div></dl>}
        <div className="case-cta">
          {p.live && <a className="btn primary" href={p.live} target="_blank" rel="noreferrer">{t("work.live")} <ArrowUpRight size={16} className="arr" /></a>}
          <a className={p.live ? "btn ghost" : "btn primary"} href={study}>{pick(workCopy.readFullCase)} <ArrowUpRight size={16} className="arr" /></a>
          <ProjectSource p={p} />
        </div>
      </div>
    </article>
  );
}

export function Work() {
  const { t, pick, num, lang } = useI18n();
  const [openId, setOpenId] = useState<string | null>(null);
  const [Panel, setPanel] = useState<typeof import("./ProjectModal").ProjectModal | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    if (!openId || Panel || loadFailed) return;
    let active = true;
    // Commit the actual dialog as soon as the on-demand import is ready. A
    // new Suspense boundary would otherwise delay even a resolved local chunk.
    import("./ProjectModal").then(({ ProjectModal }) => {
      if (active) setPanel(() => ProjectModal);
    }, () => { if (active) setLoadFailed(true); });
    return () => { active = false; };
  }, [openId, Panel, loadFailed]);
  const [filter, setFilter] = useState<WorkFilter>("all");
  const [query, setQuery] = useState("");
  const projectIndex = useMemo(indexProjects, []);
  const filterCounts: Record<WorkFilter, number> = {
    all: projectIndex.length,
    live: projectIndex.filter(({ categories }) => categories.live).length,
    web: projectIndex.filter(({ categories }) => categories.web).length,
    mobile: projectIndex.filter(({ categories }) => categories.mobile).length,
    games: projectIndex.filter(({ categories }) => categories.games).length,
  };
  const normalizedQuery = normalizeSearch(query);
  const matchingProjects = useMemo(() => {
    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    return projectIndex.filter(({ searchText, categories }) => {
      const matchesFilter = filter === "all" || categories[filter];
      const matchesQuery = terms.every((term) => searchText.includes(term));
      return matchesFilter && matchesQuery;
    });
  }, [filter, normalizedQuery, projectIndex]);
  const discoveryActive = filter !== "all" || normalizedQuery.length > 0;
  const resultSummary = lang === "ar"
    ? `عدد المشاريع المطابقة: ${num(matchingProjects.length)}`
    : `${num(matchingProjects.length)} ${matchingProjects.length === 1 ? "project" : "projects"} found`;
  const resetDiscovery = () => {
    setFilter("all");
    setQuery("");
  };

  useEffect(() => {
    const h = (e: Event) => setOpenId((e as CustomEvent<string>).detail);
    window.addEventListener("open-project", h);
    const m = location.hash.match(/^#p\/([\w-]+)/);
    let id = 0;
    if (m && projects.some((x) => x.id === m[1])) {
      id = window.setTimeout(() => {
        document.getElementById("work")?.scrollIntoView();
        setOpenId(m[1]);
      }, 0);
    }
    return () => {
      window.removeEventListener("open-project", h);
      clearTimeout(id);
    };
  }, []);
  useEffect(() => {
    const base = location.pathname + location.search;
    history.replaceState(null, "", openId ? `${base}#p/${openId}` : location.hash.startsWith("#p/") ? `${base}#work` : location.href.replace(location.origin, ""));
  }, [openId]);
  const openProject = projects.find((x) => x.id === openId);
  return (
    <section id="work">
      <div className="wrap work-head">
        <div className="kicker">{t("work.kicker")}</div>
        <h2 className="h2">{t("work.title")}</h2>
        <p className="lead">{t("work.sub")}</p>
      </div>
      <div className="wrap work-discovery" dir={lang === "ar" ? "rtl" : "ltr"}>
        <div className="work-discovery__toolbar">
          <label className="work-discovery__search">
            <Search aria-hidden="true" />
            <span className="work-discovery__sr-only">{pick(workCopy.searchLabel)}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={pick(workCopy.searchPlaceholder)}
              aria-label={pick(workCopy.searchLabel)}
            />
            {query.length > 0 && (
              <button className="work-discovery__clear" type="button" onClick={() => setQuery("")} aria-label={pick(workCopy.clearSearch)}>
                <X aria-hidden="true" />
              </button>
            )}
          </label>
          <button className="work-discovery__reset" type="button" onClick={resetDiscovery} disabled={!discoveryActive}>
            <RotateCcw aria-hidden="true" />
            <span>{pick(workCopy.reset)}</span>
          </button>
        </div>
        <div className="work-discovery__filters" role="group" aria-label={pick(workCopy.filterLabel)}>
          {filterOptions.map((option) => (
            <button
              key={option.key}
              className="work-discovery__chip"
              type="button"
              aria-pressed={filter === option.key}
              aria-label={`${pick(option.label)} (${num(filterCounts[option.key])})`}
              onClick={() => setFilter(option.key)}
            >
              <span>{pick(option.label)}</span>
              <span className="work-discovery__count" aria-hidden="true">{num(filterCounts[option.key])}</span>
            </button>
          ))}
        </div>
        <p className="work-discovery__status" role="status" aria-live="polite" aria-atomic="true">{resultSummary}</p>
      </div>
      {discoveryActive ? (
        <div className="wrap" id="work-results">
          <div className="more-head">
            <h3>{pick(workCopy.matches)}</h3>
            <span className="mono">{num(matchingProjects.length).padStart(2, "0")}</span>
          </div>
          {matchingProjects.length > 0 ? (
            <div className="work-grid">
              {matchingProjects.map(({ p, index }) => (
                <Card key={p.id} p={p} i={index} onOpen={() => setOpenId(p.id)} />
              ))}
            </div>
          ) : (
            <div className="work-discovery__empty">
              <h3>{pick(workCopy.emptyTitle)}</h3>
              <p>{pick(workCopy.emptyText)}</p>
              <button className="work-discovery__reset" type="button" onClick={resetDiscovery}>
                <RotateCcw aria-hidden="true" />
                <span>{pick(workCopy.reset)}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="wrap cases">
            {featured.map((p) => (
              <Case key={p.id} p={p} i={projects.findIndex((project) => project.id === p.id)} onOpen={() => setOpenId(p.id)} />
            ))}
          </div>
          <div className="wrap">
            <div className="more-head">
              <h3>{t("work.more")}</h3>
              <span className="mono">{String(others.length).padStart(2, "0")}</span>
            </div>
            <div className="work-grid">
              {others.map((p) => (
                <Card key={p.id} p={p} i={projects.findIndex((project) => project.id === p.id)} onOpen={() => setOpenId(p.id)} />
              ))}
            </div>
          </div>
        </>
      )}
      <AnimatePresence>{openProject && (
        <ModuleBoundary key={openProject.id} onClose={() => setOpenId(null)}>
          {Panel ? <Panel p={openProject} onClose={() => setOpenId(null)} /> : loadFailed ? <ModuleFailure onClose={() => setOpenId(null)} /> :
            <span className="work-discovery__sr-only" role="status">{lang === "ar" ? "جارٍ فتح تفاصيل المشروع" : "Opening project details"}</span>}
        </ModuleBoundary>
        )}</AnimatePresence>
    </section>
  );
}
