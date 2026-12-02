export const GALLERY_FILTERS = ["all", "live", "web", "mobile", "games"] as const;
export type GalleryFilter = (typeof GALLERY_FILTERS)[number];
export type GalleryLanguage = "en" | "ar";

/** Stable project IDs accepted by gallery hashes and story return links. */
export const GALLERY_PROJECT_IDS = [
  "linkme", "firdaws", "lastthread", "cheese", "arcade", "ludo", "crime", "fit", "journal",
] as const;
export type GalleryProjectId = (typeof GALLERY_PROJECT_IDS)[number];

export const GALLERY_QUERY_MAX = 120;
const filterSet = new Set<string>(GALLERY_FILTERS);
const projectSet = new Set<string>(GALLERY_PROJECT_IDS);

export type GalleryLocation = {
  lang: GalleryLanguage;
  filter: GalleryFilter;
  query: string;
  modalId: GalleryProjectId | null;
  anchorId: GalleryProjectId | null;
  isWorkHash: boolean;
};

type LocationLike = Pick<Location, "pathname" | "search" | "hash">;

function cleanQuery(value: string | null | undefined) {
  return (value ?? "").trim().slice(0, GALLERY_QUERY_MAX);
}

export function isGalleryFilter(value: string | null | undefined): value is GalleryFilter {
  return Boolean(value && filterSet.has(value));
}

export function isGalleryProjectId(value: string | null | undefined): value is GalleryProjectId {
  return Boolean(value && projectSet.has(value));
}

export function homePath(lang: GalleryLanguage) {
  return lang === "ar" ? "/ar/" : "/";
}

export function galleryLanguage(pathname: string): GalleryLanguage {
  return /^\/ar(?:\/|$)/.test(pathname) ? "ar" : "en";
}

export function parseGalleryLocation(input?: LocationLike): GalleryLocation {
  const current = input ?? (typeof location === "undefined" ? { pathname: "/", search: "", hash: "" } : location);
  const params = new URLSearchParams(current.search);
  const requestedFilter = params.get("work");
  const filter = isGalleryFilter(requestedFilter) ? requestedFilter : "all";
  const hash = current.hash || "";
  const modalMatch = hash.match(/^#p\/([a-z0-9-]+)$/i);
  const anchorMatch = hash.match(/^#project-([a-z0-9-]+)$/i);
  const modalId = modalMatch && isGalleryProjectId(modalMatch[1].toLowerCase())
    ? modalMatch[1].toLowerCase() as GalleryProjectId
    : null;
  const anchorId = anchorMatch && isGalleryProjectId(anchorMatch[1].toLowerCase())
    ? anchorMatch[1].toLowerCase() as GalleryProjectId
    : null;
  return {
    lang: galleryLanguage(current.pathname),
    filter,
    query: cleanQuery(params.get("q")),
    modalId,
    anchorId,
    isWorkHash: hash === "#work",
  };
}

export type GalleryUrlOptions = {
  lang: GalleryLanguage;
  filter?: GalleryFilter;
  query?: string;
  includeQuery?: boolean;
  modalId?: GalleryProjectId | null;
  anchorId?: GalleryProjectId | null;
  workHash?: boolean;
};

/** Build only the small set of home URLs accepted by gallery navigation. */
export function buildGalleryUrl({
  lang,
  filter = "all",
  query = "",
  includeQuery = false,
  modalId = null,
  anchorId = null,
  workHash = true,
}: GalleryUrlOptions) {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("work", filter);
  const safeQuery = cleanQuery(query);
  if (includeQuery && safeQuery) params.set("q", safeQuery);
  const search = params.toString();
  const hash = modalId && isGalleryProjectId(modalId)
    ? `#p/${modalId}`
    : anchorId && isGalleryProjectId(anchorId)
      ? `#project-${anchorId}`
      : workHash ? "#work" : "";
  return `${homePath(lang)}${search ? `?${search}` : ""}${hash}`;
}

/** Validate a story-provided gallery return value without permitting an open redirect. */
export function sanitizeGalleryReturnHref(value: string, origin: string, includeQuery = true): string | null {
  try {
    const url = new URL(value, origin);
    if (url.origin !== origin) return null;
    if (url.pathname !== "/" && url.pathname !== "/ar/" && url.pathname !== "/ar") return null;
    const supportedHash = url.hash === "" || url.hash === "#work"
      || /^#p\/[a-z0-9-]+$/i.test(url.hash)
      || /^#project-[a-z0-9-]+$/i.test(url.hash);
    if (!supportedHash) return null;
    const parsed = parseGalleryLocation(url);
    if (url.hash.startsWith("#p/") && !parsed.modalId) return null;
    if (url.hash.startsWith("#project-") && !parsed.anchorId) return null;
    return buildGalleryUrl({
      lang: parsed.lang,
      filter: parsed.filter,
      query: parsed.query,
      includeQuery,
      modalId: parsed.modalId,
      anchorId: parsed.anchorId,
      workHash: parsed.isWorkHash || (!parsed.modalId && !parsed.anchorId),
    });
  } catch {
    return null;
  }
}
