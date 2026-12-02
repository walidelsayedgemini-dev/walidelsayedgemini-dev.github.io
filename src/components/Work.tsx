import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Lock, Radio, RotateCcw, Search, X } from "lucide-react";
import { useI18n, type Bi } from "../i18n";
import { projects, projectData, featured, others, type Project } from "../data/projects";
import { highlights } from "../data/highlights";
import { caseStudyPath } from "../data/case-studies";
const ProjectModal = lazy(() => import("./ProjectModal").then((m) => ({ default: m.ProjectModal })));
import { asset, usePrefersReduced, useSoftTilt, GithubIcon } from "../lib/util";
import { ModuleBoundary } from "./ModuleBoundary";
import { SOFT_EASE } from "../lib/motion-profile";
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

function Card({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  const { t, pick, num } = useI18n();
  const d = projectData(p);
  const tilt = useSoftTilt<HTMLElement>(4);
  const reduced = usePrefersReduced();

  return (
    <motion.article
      ref={tilt.ref}
      className="card"
      style={{ ["--c" as string]: p.color, ...tilt.style }}
      onPointerMove={tilt.move}
      onPointerLeave={tilt.reset}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("a, button")) onOpen();
      }}
      initial={reduced ? false : { opacity: 0, y: 24, scale: 0.995 }}
      animate={reduced ? { opacity: 1, y: 0, scale: 1 } : undefined}
      whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -4% 0px" }}
      onViewportEnter={() => tilt.ref.current?.classList.add("in")}
      transition={reduced ? { duration: 0 } : { duration: 0.6, delay: (i % 3) * 0.05, ease: SOFT_EASE }}
    >
      <div className="glare" />
      <div className="card-media">
        <img className="cv" src={asset(p.cover)} alt={`${pick(p.name)} — ${pick(p.kind)}`} loading="lazy" decoding="async" width={1280} height={800} />
        <span className="card-idx">{String(i + 1).padStart(2, "0")}</span>
        {p.live ? (
          <span className="vis live">
            <Radio /> LIVE
          </span>
        ) : d.private ? (
          <span className="vis">
            <Lock /> {t("work.private")}
          </span>
        ) : (
          <span className="vis">
            <GithubIcon width={12} height={12} /> Public
          </span>
        )}
        {p.shot && (
          <div className="shot">
            <div className="bar">
              <i />
              <i />
              <i />
            </div>
            <img src={asset(p.shot)} alt="" loading="lazy" decoding="async" />
          </div>
        )}
        {p.shotM && <img className="shotm" src={asset(p.shotM)} alt="" loading="lazy" decoding="async" />}
      </div>
      <div className="card-body">
        <div className="card-kind">{pick(p.kind)}</div>
        <h3>{pick(p.name)}</h3>
        <p>{pick(p.desc)}</p>
        <div className="tags">
          {p.tags.map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <div className="card-foot">
          <span className="cm">
            {num(d.commits)} {t("work.commits")}
          </span>
          <div className="card-links">
            <button
              className="lnk"
              type="button"
              aria-haspopup="dialog"
              aria-label={`${pick(p.name)} — ${pick(workCopy.quickDetails)}`}
              onClick={onOpen}
            >
              {pick(workCopy.quickDetails)}
            </button>
            {p.live && (
              <a className="lnk main" href={p.live} target="_blank" rel="noreferrer">
                {t("work.live")} <ArrowUpRight />
              </a>
            )}
            {d.private ? (
              <span className="lnk dis">
                <Lock /> {t("work.private")}
              </span>
            ) : (
              <a className="lnk" href={d.url} target="_blank" rel="noreferrer">
                <GithubIcon width={12} height={12} /> {t("work.repo")}
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function Case({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  const { t, pick, num, lang } = useI18n();
  const d = projectData(p);
  const reduced = usePrefersReduced();
  const items = (highlights[p.id] ?? []).slice(0, 3);
  const total = Object.values(d.languages).reduce((a, b) => a + b, 0) || 1;
  const langs = Object.entries(d.languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([n, b]) => `${n} ${Math.round((b / total) * 100)}%`);
  return (
    <motion.article
      className={`case${i % 2 ? " flip" : ""}`}
      style={{ ["--c" as string]: p.color }}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={reduced ? { opacity: 1, y: 0 } : undefined}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -4% 0px" }}
      transition={reduced ? { duration: 0 } : { duration: 0.65, ease: SOFT_EASE }}
    >
      <button className="case-media" type="button" onClick={onOpen} aria-haspopup="dialog" aria-label={`${pick(p.name)} — ${t("work.details")}`}>
        <img className="cv" src={asset(p.cover)} alt="" loading="lazy" decoding="async" width={1280} height={800} />
        {p.shot && (
          <div className="shot">
            <div className="bar">
              <i />
              <i />
              <i />
            </div>
            <img src={asset(p.shot)} alt="" loading="lazy" decoding="async" />
          </div>
        )}
        {p.shotM && <img className="shotm" src={asset(p.shotM)} alt="" loading="lazy" decoding="async" />}
        <span className="vis live">
          <Radio /> LIVE
        </span>
        <span className="case-media__open" aria-hidden="true"><ArrowUpRight size={19} /></span>
      </button>
      <div className="case-body">
        <div className="case-top mono">
          <span>{String(i + 1).padStart(2, "0")}</span>
          <i />
          <span>{t("work.featured")}</span>
        </div>
        <div className="card-kind">{pick(p.kind)}</div>
        <h3>{pick(p.name)}</h3>
        <p className="case-desc">{pick(p.desc)}</p>
        <dl className="case-facts">
          {p.role && (
            <div>
              <dt>{t("work.role")}</dt>
              <dd>{pick(p.role)}</dd>
            </div>
          )}
          {p.platform && (
            <div>
              <dt>{t("work.platform")}</dt>
              <dd>{pick(p.platform)}</dd>
            </div>
          )}
        </dl>
        {items.length > 0 && (
          <>
            <div className="case-label">{t("work.built")}</div>
            <ul className="case-list">
              {items.map((h, k) => (
                <li key={k}>
                  <Check size={15} />
                  <span>{pick(h)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="tags">
          {p.tags.map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <div className="case-metrics mono">
          <span>
            <b>{num(d.commits)}</b> {t("work.commits")}
          </span>
          <span className="ltr">{langs.join(" · ")}</span>
        </div>
        <div className="case-cta">
          {p.live && (
            <a className="btn primary" href={p.live} target="_blank" rel="noreferrer">
              {t("work.live")} <ArrowUpRight size={16} className="arr" />
            </a>
          )}
          <a className="btn ghost" href={caseStudyPath(p.id, lang)}>
            {pick(workCopy.readFullCase)} <ArrowUpRight size={16} className="arr" />
          </a>
          <button className="btn text" type="button" onClick={onOpen} aria-haspopup="dialog">
            {pick(workCopy.quickDetails)}
          </button>
          {d.private ? (
            <span className="lnk dis">
              <Lock /> {t("work.private")}
            </span>
          ) : (
            <a className="lnk" href={d.url} target="_blank" rel="noreferrer">
              <GithubIcon width={12} height={12} /> {t("work.repo")}
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function Work() {
  const { t, pick, num, lang } = useI18n();
  const [openId, setOpenId] = useState<string | null>(null);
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
          <Suspense fallback={null}>
            <ProjectModal p={openProject} onClose={() => setOpenId(null)} />
          </Suspense>
        </ModuleBoundary>
        )}</AnimatePresence>
    </section>
  );
}
