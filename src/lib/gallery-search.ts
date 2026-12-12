import type { Project } from "../data/projects";

export type GallerySearchFilter = "all" | "live" | "web" | "mobile" | "games";
export type GalleryDiscoveryCategory = Exclude<GallerySearchFilter, "all">;

export type IndexedGalleryProject = {
  p: Project;
  index: number;
  searchTokens: ReadonlySet<string>;
  orderedTokens: readonly string[];
  categories: Record<GalleryDiscoveryCategory, boolean>;
};

type SearchAliasGroup = readonly string[];

// Explicit technology aliases; support word starts while typing, not approximate spellings.
const SEARCH_ALIAS_GROUPS: SearchAliasGroup[] = [
  ["flutter", "فلاتر"],
  ["react", "reactjs"],
  ["typescript", "ts"],
  ["javascript", "js"],
  ["three.js", "threejs", "three js"],
  ["framer motion", "framer-motion"],
  ["tailwind css", "tailwind"],
  ["github pages", "github-pages"],
  ["trpc", "tRPC"],
];

function normalized(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/\u0640/g, "")
    .toLowerCase()
    .trim();
}

export function tokenizeSearch(value: string): string[] {
  return normalized(value).match(/[\p{L}\p{N}]+/gu) ?? [];
}

function searchKeys(value: string): string[] {
  const tokens = tokenizeSearch(value);
  if (tokens.length === 0) return [];
  const compact = tokens.join("");
  return compact.length > 1 ? [...tokens, compact] : tokens;
}

const projectAliases: Record<string, SearchAliasGroup[]> = {
  linkme: [["linkme", "link me", "لينك مي"]],
  firdaws: [["firdaws", "firdaus", "الفردوس"]],
  lastthread: [["the last thread", "last thread", "lastthread", "الخيط الأخير"]],
  cheese: [["who ate the cheese", "cheese", "مين أكل الجبنة"]],
  arcade: [["yaseen arcade", "arcade", "أركيد ياسين"]],
  ludo: [["yaseen ludo", "ludo", "ليدو ياسين"]],
  crime: [["ysn crime files", "crime files", "crime", "ملفات ياسين الجنائية"]],
  fit: [["ysn fit", "fit", "fitness", "لياقة"]],
  journal: [["yaseen journal", "journal", "مفكرة ياسين"]],
};

function addAliasGroup(tokens: Set<string>, group: SearchAliasGroup) {
  for (const alias of group) for (const key of searchKeys(alias)) tokens.add(key);
}

function classifyProject(p: Project, metadata: string): Record<GalleryDiscoveryCategory, boolean> {
  const classificationMetadata = normalized(metadata);
  const primaryKind = normalized(`${p.kind.en} ${p.kind.ar}`);
  return {
    live: Boolean(p.live),
    web: /\b(?:web|browser|pwa|vercel|github pages|react(?:\s*\d+)?|vite)\b/.test(classificationMetadata),
    mobile: /\b(?:android|flutter|capacitor|mobile)\b/.test(classificationMetadata),
    games: /\bgame(?:s)?\b/.test(primaryKind) || /لعب/u.test(primaryKind),
  };
}

export function normalizeGallerySearch(value: string) {
  return normalized(value);
}

export function createGallerySearchIndex(projects: Project[]): IndexedGalleryProject[] {
  return projects.map((p, index) => {
    const metadata = [
      p.id, p.name.en, p.name.ar, p.kind.en, p.kind.ar, p.desc.en, p.desc.ar,
      ...p.tags, p.platform?.en, p.platform?.ar,
    ].filter(Boolean).join(" ");
    const searchTokens = new Set(tokenizeSearch(metadata));
    for (const group of projectAliases[p.id] ?? []) addAliasGroup(searchTokens, group);
    const tags = new Set(p.tags.flatMap(searchKeys));
    for (const group of SEARCH_ALIAS_GROUPS) {
      if (group.some(alias => tags.has(tokenizeSearch(alias).join("")) || tags.has(normalized(alias)))) addAliasGroup(searchTokens, group);
    }
    return { p, index, searchTokens, orderedTokens: [...searchTokens].sort(), categories: classifyProject(p, metadata) };
  });
}

function hasWordStart(words: readonly string[], term: string) {
  let left = 0, right = words.length;
  while (left < right) {
    const middle = (left + right) >>> 1;
    if (words[middle] < term) left = middle + 1; else right = middle;
  }
  return Boolean(words[left]?.startsWith(term));
}

export function findGalleryMatches(
  projectIndex: IndexedGalleryProject[],
  filter: GallerySearchFilter,
  query: string,
): IndexedGalleryProject[] {
  const terms = tokenizeSearch(query);
  return projectIndex.filter(({ searchTokens, orderedTokens, categories }) => {
    const matchesFilter = filter === "all" || categories[filter];
    const matchesQuery = terms.every((term) => searchTokens.has(term) || hasWordStart(orderedTokens, term));
    return matchesFilter && matchesQuery;
  });
}
