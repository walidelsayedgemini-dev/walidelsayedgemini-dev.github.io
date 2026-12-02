import type { ProjectType } from "./brief";

export const CONTACT_BRIEF_INTENT_EVENT = "walid:contact-brief-intent";

const CONTACT_BRIEF_INTENTS = {
  linkme: { key: "linkme", projectType: "web" },
  firdaws: { key: "firdaws", projectType: "mobile" },
  lastthread: { key: "lastthread", projectType: "game" },
} as const satisfies Record<string, { key: string; projectType: ProjectType }>;

export type ContactBriefIntentKey = keyof typeof CONTACT_BRIEF_INTENTS;
export type ContactBriefIntent = {
  key: ContactBriefIntentKey;
  projectType: (typeof CONTACT_BRIEF_INTENTS)[ContactBriefIntentKey]["projectType"];
};

type ContactLocationLike = Pick<Location, "search" | "hash">;

function intentForKey(value: unknown): ContactBriefIntent | null {
  if (typeof value !== "string" || !Object.hasOwn(CONTACT_BRIEF_INTENTS, value)) return null;
  const intent = CONTACT_BRIEF_INTENTS[value as ContactBriefIntentKey];
  return { key: intent.key, projectType: intent.projectType };
}

/** Accept only the explicit brief link; #contact remains a supported legacy alias. */
export function parseContactBriefIntent(input?: ContactLocationLike): ContactBriefIntent | null {
  const current = input ?? (typeof location === "undefined" ? null : location);
  if (!current || (current.hash !== "#project-brief" && current.hash !== "#contact")) return null;
  return intentForKey(new URLSearchParams(current.search).get("brief"));
}

/** Parse the optional same-document event without guessing from arbitrary event data. */
export function parseContactBriefIntentEvent(event: Event): ContactBriefIntent | null {
  const detail = (event as CustomEvent<unknown>).detail;
  const key = typeof detail === "string"
    ? detail
    : detail && typeof detail === "object" && "key" in detail
      ? (detail as { key?: unknown }).key
      : null;
  return intentForKey(key);
}

/** Optional bridge for same-document CTAs; native links remain the primary contract. */
export function requestContactBriefIntent(key: ContactBriefIntentKey) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CONTACT_BRIEF_INTENT_EVENT, { detail: { key } }));
}
