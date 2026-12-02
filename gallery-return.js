(() => {
  "use strict";

  const PROJECTS = new Set(["linkme", "firdaws", "lastthread", "cheese", "arcade", "ludo", "crime", "fit", "journal"]);
  const FILTERS = new Set(["all", "live", "web", "mobile", "games"]);
  const QUERY_MAX = 120;
  const validProject = (value) => PROJECTS.has(String(value || "").toLowerCase());
  const safeQuery = (value) => String(value || "").trim().slice(0, QUERY_MAX);
  const storyMatch = () => location.pathname.match(/^\/(ar\/)?projects\/([a-z0-9-]+)\/?$/i);
  const validHome = (url) => url.origin === location.origin && (url.pathname === "/" || url.pathname === "/ar/" || url.pathname === "/ar");

  function storyContext() {
    const params = new URLSearchParams(location.search);
    const filter = params.get("work") || "all";
    if (!FILTERS.has(filter)) return { filter: "all", query: "" };
    return { filter, query: safeQuery(params.get("q")) };
  }

  function explicitHome(value) {
    if (!value || value === "true") return null;
    try {
      const candidate = new URL(value, location.href);
      return validHome(candidate) ? candidate : null;
    } catch {
      return null;
    }
  }

  function galleryReturn(value, projectId) {
    const declared = explicitHome(value);
    const context = storyContext();
    const source = declared || new URL(location.pathname.startsWith("/ar/") ? "/ar/" : "/", location.origin);
    const declaredFilter = declared?.searchParams.get("work");
    const filter = declaredFilter && FILTERS.has(declaredFilter) ? declaredFilter : context.filter;
    const query = safeQuery(declared?.searchParams.get("q") || context.query);
    const modal = declared?.hash.match(/^#p\/([a-z0-9-]+)$/i);
    const anchor = declared?.hash.match(/^#project-([a-z0-9-]+)$/i);
    if (modal && !validProject(modal[1])) return null;
    if (anchor && !validProject(anchor[1])) return null;
    const next = new URL(source.pathname === "/ar" ? "/ar/" : source.pathname, location.origin);
    if (filter !== "all") next.searchParams.set("work", filter);
    if (query) next.searchParams.set("q", query);
    next.hash = modal ? `p/${modal[1].toLowerCase()}` : `project-${(anchor?.[1] || projectId).toLowerCase()}`;
    return `${next.pathname}${next.search}${next.hash}`;
  }

  function storyLanguage(language, projectId) {
    const lang = String(language || "").toLowerCase();
    if ((lang !== "en" && lang !== "ar") || !validProject(projectId)) return null;
    const next = new URL(`${lang === "ar" ? "/ar/" : "/"}projects/${projectId}/`, location.origin);
    const context = storyContext();
    if (context.filter !== "all") next.searchParams.set("work", context.filter);
    if (context.query) next.searchParams.set("q", context.query);
    return `${next.pathname}${next.search}`;
  }

  function decorate() {
    const match = storyMatch();
    const projectId = match?.[2]?.toLowerCase();
    if (!projectId || !validProject(projectId)) return;
    document.querySelectorAll("a[data-gallery-return]").forEach((link) => {
      const href = galleryReturn(link.getAttribute("data-gallery-return"), projectId);
      if (href) link.setAttribute("href", href);
    });
    const context = storyContext();
    document.querySelectorAll("a[data-study-contact]").forEach((link) => {
      if (link.dataset.studyContact !== projectId) return;
      const url = new URL(match[1] ? "/ar/" : "/", location.origin);
      url.searchParams.set("brief", projectId);
      if (context.filter !== "all") url.searchParams.set("work", context.filter);
      if (context.query) url.searchParams.set("q", context.query);
      link.setAttribute("href", `${url.pathname}${url.search}#project-brief`);
    });
    document.querySelectorAll("a[data-story-language]").forEach((link) => {
      const href = storyLanguage(link.getAttribute("data-story-language"), projectId);
      if (href) link.setAttribute("href", href);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", decorate, { once: true });
  else decorate();
})();
