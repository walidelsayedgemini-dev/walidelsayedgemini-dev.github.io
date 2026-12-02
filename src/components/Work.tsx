import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ArrowUpRight, Link2, RotateCcw, Search, X } from "lucide-react";
import { useI18n, type Bi } from "../i18n";
import { projects, projectData, featured, others, type Project } from "../data/projects";
import { caseStudyPath } from "../data/case-studies";
import { asset } from "../lib/util";
import { copyText } from "../lib/clipboard";
import {
  buildGalleryUrl,
  isGalleryProjectId,
  parseGalleryLocation,
  type GalleryFilter,
  type GalleryProjectId,
} from "../lib/gallery-location";
import { ModuleBoundary, ModuleFailure } from "./ModuleBoundary";
import "./work-controls.css";

type WorkFilter = GalleryFilter;
type DiscoveryCategory = Exclude<WorkFilter, "all">;
type GalleryHistory = { gallery?: { filter: WorkFilter; query: string; openId: GalleryProjectId | null; modalEntry?: boolean } };
type ShareStatus = "idle" | "copied" | "failed";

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
  tryPlatform: { en: "Try the platform", ar: "جرّب المنصة" },
  share: { en: "Copy share link", ar: "انسخ رابط المشاركة" },
  copied: { en: "Share link copied", ar: "تم نسخ رابط المشاركة" },
  copyFailed: { en: "Copy unavailable — use the link below", ar: "تعذّر النسخ — استخدم الرابط أدناه" },
  fallbackLink: { en: "Open share link", ar: "افتح رابط المشاركة" },
  shareHint: { en: "Shared links include the active search.", ar: "رابط المشاركة يتضمن البحث الحالي." },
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

function storyHref(id: string, lang: "en" | "ar", filter: WorkFilter, query: string) {
  const base = caseStudyPath(id, lang);
  const params = new URLSearchParams();
  if (filter !== "all") params.set("work", filter);
  if (query.trim()) params.set("q", query.trim().slice(0, 120));
  const search = params.toString();
  return `${base}${search ? `?${search}` : ""}`;
}

function Card({ p, i, onOpen, galleryReturn, storyLink, onStoryOpen }: { p: Project; i: number; onOpen: () => void; galleryReturn: string; storyLink: string; onStoryOpen: () => void }) {
  const { t, pick, lang } = useI18n();
  const summary = summaries[p.id];
  return (
    <article id={`project-${p.id}`} className="card" style={{ ["--c" as string]: p.color }} onClick={(e) => {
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
          {p.role && <a className="lnk" href={storyLink} data-gallery-return={galleryReturn} onClick={onStoryOpen}>{pick(workCopy.readFullCase)}</a>}
          <button className={p.live ? "lnk" : "lnk main"} type="button" aria-haspopup="dialog" aria-label={`${pick(p.name)} — ${pick(workCopy.quickDetails)}`} onClick={onOpen}>{pick(workCopy.quickDetails)}</button>
          <ProjectSource p={p} />
        </div></div>
      </div>
    </article>
  );
}

function Case({ p, i, onOpen, galleryReturn, storyLink, onStoryOpen }: { p: Project; i: number; onOpen: () => void; galleryReturn: string; storyLink: string; onStoryOpen: () => void }) {
  const { t, pick, lang } = useI18n();
  const summary = summaries[p.id];
  const role = summary?.role ?? p.role;
  const liveLabel = p.id === "linkme" ? pick(workCopy.tryPlatform) : t("work.live");
  return (
    <article id={`project-${p.id}`} className={`case${i % 2 ? " flip" : ""}`} style={{ ["--c" as string]: p.color }}>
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
          {p.live && <a className="btn primary" href={p.live} target="_blank" rel="noreferrer">{liveLabel} <ArrowUpRight size={16} className="arr" /></a>}
          <a className={p.live ? "btn ghost" : "btn primary"} href={storyLink} data-gallery-return={galleryReturn} onClick={onStoryOpen}>{pick(workCopy.readFullCase)} <ArrowUpRight size={16} className="arr" /></a>
          <ProjectSource p={p} />
        </div>
      </div>
    </article>
  );
}

function historyGallery(): GalleryHistory["gallery"] {
  const state = history.state as GalleryHistory | null;
  return state?.gallery;
}

export function Work() {
  const { t, pick, num, lang } = useI18n();
  const [openId, setOpenId] = useState<GalleryProjectId | null>(null);
  const [Panel, setPanel] = useState<typeof import("./ProjectModal").ProjectModal | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [filter, setFilter] = useState<WorkFilter>("all");
  const [query, setQuery] = useState("");
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");
  const projectIndex = useMemo(indexProjects, []);

  useEffect(() => {
    if (!openId || Panel || loadFailed) return;
    let active = true;
    import("./ProjectModal").then(({ ProjectModal }) => {
      if (active) setPanel(() => ProjectModal);
    }, () => { if (active) setLoadFailed(true); });
    return () => { active = false; };
  }, [openId, Panel, loadFailed]);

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

  const writeGalleryHistory = (nextFilter: WorkFilter, nextQuery: string, nextOpenId: GalleryProjectId | null, mode: "push" | "replace", hashId?: GalleryProjectId | null, modalEntry = false) => {
    const parsed = parseGalleryLocation();
    const href = buildGalleryUrl({ lang: parsed.lang, filter: nextFilter, query: nextQuery, includeQuery: true, modalId: nextOpenId, anchorId: hashId, workHash: !nextOpenId && !hashId });
    const state: GalleryHistory = { ...(history.state as GalleryHistory | null), gallery: { filter: nextFilter, query: nextQuery, openId: nextOpenId, modalEntry } };
    if (mode === "push") history.pushState(state, "", href);
    else history.replaceState(state, "", href);
  };

  const openProject = (id: string, mode: "push" | "replace" = "push") => {
    if (!isGalleryProjectId(id)) return;
    const nextId = id as GalleryProjectId;
    const current = parseGalleryLocation();
    if (current.modalId === nextId) { setOpenId(nextId); return; }
    const currentState = historyGallery();
    writeGalleryHistory(currentState?.filter ?? current.filter, currentState?.query ?? current.query, nextId, mode, null, mode === "push");
    setOpenId(nextId);
  };

  const closeProject = () => {
    if (!openId) return;
    const current = parseGalleryLocation();
    const state = historyGallery();
    if (current.modalId === openId && state?.openId === openId && state.modalEntry) {
      history.back();
      return;
    }
    writeGalleryHistory(filter, query, null, "replace");
    setOpenId(null);
  };

  const updateDiscovery = (nextFilter: WorkFilter, nextQuery: string, mode: "push" | "replace") => {
    const cleanQuery = nextQuery.slice(0, 120);
    if (nextFilter === filter && cleanQuery === query && !openId) return;
    writeGalleryHistory(nextFilter, cleanQuery, null, mode);
    setFilter(nextFilter);
    setQuery(cleanQuery);
    setOpenId(null);
  };

  const resetDiscovery = () => updateDiscovery("all", "", "push");
  const shareHref = buildGalleryUrl({ lang, filter, query, includeQuery: true, workHash: true });
  const shareUrl = typeof window === "undefined" || !window.location?.origin ? shareHref : `${window.location.origin}${shareHref}`;
  const copyShare = async () => {
    const copied = await copyText(shareUrl);
    setShareStatus(copied ? "copied" : "failed");
    window.setTimeout(() => setShareStatus("idle"), 4500);
  };
  const galleryReturn = (id: GalleryProjectId) => buildGalleryUrl({ lang, filter, query, includeQuery: true, anchorId: id, workHash: true });
  const storyLink = (id: string) => storyHref(id, lang, filter, query);
  const rememberStory = (id: GalleryProjectId) => {
    const parsed = parseGalleryLocation();
    const currentState = historyGallery();
    const nextFilter = currentState?.filter ?? filter;
    const nextQuery = currentState?.query ?? query;
    const href = buildGalleryUrl({ lang: parsed.lang, filter: nextFilter, query: nextQuery, includeQuery: true, anchorId: id, workHash: true });
    history.replaceState({ ...(history.state as GalleryHistory | null), gallery: { filter: nextFilter, query: nextQuery, openId: null, modalEntry: false } }, "", href);
  };
  const initialRestore = useRef(true);

  useEffect(() => {
    const restore = () => {
      const parsed = parseGalleryLocation();
      const stored = historyGallery();
      const restoredQuery = parsed.query || stored?.query || "";
      setFilter(parsed.filter);
      setQuery(restoredQuery);
      setOpenId(parsed.modalId);
      const modalEntry = !initialRestore.current && Boolean(stored?.modalEntry);
      const nextState: GalleryHistory = { ...(history.state as GalleryHistory | null), gallery: { filter: parsed.filter, query: restoredQuery, openId: parsed.modalId, modalEntry } };
      history.replaceState(nextState, "", location.href);
      initialRestore.current = false;
      window.setTimeout(() => {
        if (parsed.anchorId) document.getElementById(`project-${parsed.anchorId}`)?.scrollIntoView({ block: "center" });
        else if (parsed.modalId) document.getElementById("work")?.scrollIntoView();
      }, 40);
    };
    restore();
    const onPopState = restore;
    const onProjectOpen = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (id) openProject(id);
    };
    const onLanguage = () => {
      const parsed = parseGalleryLocation();
      const currentState = historyGallery();
      const restoredQuery = parsed.query || currentState?.query || "";
      history.replaceState({ ...(history.state as GalleryHistory | null), gallery: { filter: parsed.filter, query: restoredQuery, openId: parsed.modalId, modalEntry: false } }, "", location.href);
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("open-project", onProjectOpen);
    window.addEventListener("languagechange", onLanguage);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("open-project", onProjectOpen);
      window.removeEventListener("languagechange", onLanguage);
    };
    // The gallery is mounted once by the deferred island; popstate restores current URL state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section id="work">
      <div className="wrap work-head">
        <div className="kicker">{t("work.kicker")}</div>
        <h2 className="h2">{t("work.title")}</h2>
        <p className="lead">{t("work.sub")}</p>
      </div>
      {!discoveryActive && (
        <div className="wrap cases work-spotlight">
          <Case p={featured[0]} i={projects.findIndex((project) => project.id === featured[0].id)} onOpen={() => openProject(featured[0].id)} galleryReturn={galleryReturn(featured[0].id as GalleryProjectId)} storyLink={storyLink(featured[0].id)} onStoryOpen={() => rememberStory(featured[0].id as GalleryProjectId)} />
        </div>
      )}
      <div className="wrap work-discovery" id="work-discovery" dir={lang === "ar" ? "rtl" : "ltr"}>
        <div className="work-discovery__toolbar">
          <label className="work-discovery__search">
            <Search aria-hidden="true" />
            <span className="work-discovery__sr-only">{pick(workCopy.searchLabel)}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => updateDiscovery(filter, event.target.value, "replace")}
              placeholder={pick(workCopy.searchPlaceholder)}
              aria-label={pick(workCopy.searchLabel)}
            />
            {query.length > 0 && (
              <button className="work-discovery__clear" type="button" onClick={() => updateDiscovery(filter, "", "replace")} aria-label={pick(workCopy.clearSearch)}>
                <X aria-hidden="true" />
              </button>
            )}
          </label>
          <button className="work-discovery__reset" type="button" onClick={resetDiscovery} disabled={!discoveryActive}>
            <RotateCcw aria-hidden="true" />
            <span>{pick(workCopy.reset)}</span>
          </button>
          <button className="work-discovery__reset work-discovery__share" type="button" onClick={() => void copyShare()} aria-label={pick(workCopy.share)}>
            <Link2 aria-hidden="true" />
            <span>{shareStatus === "copied" ? pick(workCopy.copied) : pick(workCopy.share)}</span>
          </button>
          {query.trim() && <span className="work-discovery__share-hint">{pick(workCopy.shareHint)}</span>}
        </div>
        <div className="work-discovery__filters" role="group" aria-label={pick(workCopy.filterLabel)}>
          {filterOptions.map((option) => (
            <button
              key={option.key}
              className="work-discovery__chip"
              type="button"
              aria-pressed={filter === option.key}
              aria-label={`${pick(option.label)} (${num(filterCounts[option.key])})`}
              onClick={() => updateDiscovery(option.key, query, "push")}
            >
              <span>{pick(option.label)}</span>
              <span className="work-discovery__count" aria-hidden="true">{num(filterCounts[option.key])}</span>
            </button>
          ))}
        </div>
        <p className="work-discovery__status" role="status" aria-live="polite" aria-atomic="true">{resultSummary}</p>
        {shareStatus === "failed" && <p className="work-discovery__status" role="status">{pick(workCopy.copyFailed)} · <a href={shareHref}>{pick(workCopy.fallbackLink)}</a></p>}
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
                <Card key={p.id} p={p} i={index} onOpen={() => openProject(p.id)} galleryReturn={galleryReturn(p.id as GalleryProjectId)} storyLink={storyLink(p.id)} onStoryOpen={() => rememberStory(p.id as GalleryProjectId)} />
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
            {featured.slice(1).map((p) => (
              <Case key={p.id} p={p} i={projects.findIndex((project) => project.id === p.id)} onOpen={() => openProject(p.id)} galleryReturn={galleryReturn(p.id as GalleryProjectId)} storyLink={storyLink(p.id)} onStoryOpen={() => rememberStory(p.id as GalleryProjectId)} />
            ))}
          </div>
          <div className="wrap">
            <div className="more-head">
              <h3>{t("work.more")}</h3>
              <span className="mono">{String(others.length).padStart(2, "0")}</span>
            </div>
            <div className="work-grid">
              {others.map((p) => (
                <Card key={p.id} p={p} i={projects.findIndex((project) => project.id === p.id)} onOpen={() => openProject(p.id)} galleryReturn={galleryReturn(p.id as GalleryProjectId)} storyLink={storyLink(p.id)} onStoryOpen={() => rememberStory(p.id as GalleryProjectId)} />
              ))}
            </div>
          </div>
        </>
      )}
      <AnimatePresence>{projects.find((x) => x.id === openId) && (
        <ModuleBoundary key={openId} onClose={closeProject}>
          {Panel ? <Panel p={projects.find((x) => x.id === openId)!} onClose={closeProject} /> : loadFailed ? <ModuleFailure onClose={closeProject} /> :
            <span className="work-discovery__sr-only" role="status">{lang === "ar" ? "جارٍ فتح تفاصيل المشروع" : "Opening project details"}</span>}
        </ModuleBoundary>
      )}</AnimatePresence>
    </section>
  );
}
