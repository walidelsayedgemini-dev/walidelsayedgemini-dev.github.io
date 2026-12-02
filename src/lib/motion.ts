import { useSyncExternalStore } from "react";

export type MotionMode = "full" | "lite" | "off";

const STORAGE_KEY = "motion";
export const MOTION_PREFERENCE_EVENT = "motionpreferencechange";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
let volatileMode: MotionMode | null = null;

const isMotionMode = (value: unknown): value is MotionMode => value === "full" || value === "lite" || value === "off";

/** Preserve the animated portfolio by default; optimize rendering, not its identity. */
export function getMotionMode(): MotionMode {
  if (typeof window === "undefined") return "full";
  if (volatileMode) return volatileMode;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isMotionMode(saved) ? saved : "full";
  } catch {
    return "full";
  }
}

/** The OS reduced-motion preference always takes precedence over the saved choice. */
export function getEffectiveMotionMode(mode: MotionMode = getMotionMode()): MotionMode {
  if (typeof window === "undefined") return mode;
  try {
    return window.matchMedia(REDUCED_QUERY).matches ? "off" : mode;
  } catch {
    return mode;
  }
}

export function getInitialEffectiveMotionMode(): MotionMode {
  return getEffectiveMotionMode(getMotionMode());
}

/** Switch from the deterministic SSR snapshot to persisted browser preferences. */
export function commitInitialMotionPreference(): void {
  snapshot = undefined;
  window.dispatchEvent(new Event(MOTION_PREFERENCE_EVENT));
}

export function setMotionMode(mode: MotionMode): void {
  if (!isMotionMode(mode)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
    volatileMode = null;
  } catch {
    volatileMode = mode;
  }
  window.dispatchEvent(new Event(MOTION_PREFERENCE_EVENT));
}

interface MotionSnapshot { mode: MotionMode; effectiveMode: MotionMode }
const serverSnapshot: MotionSnapshot = { mode: "full", effectiveMode: "full" };
let snapshot: MotionSnapshot | undefined;
function readSnapshot(): MotionSnapshot {
  const mode = getMotionMode();
  const effectiveMode = getEffectiveMotionMode(mode);
  if (!snapshot || snapshot.mode !== mode || snapshot.effectiveMode !== effectiveMode) snapshot = { mode, effectiveMode };
  return snapshot;
}

// One browser subscription for the entire portfolio, not three listeners and an
// unconditional post-mount state update for every reveal, card and heading.
const listeners = new Set<() => void>();
let disconnect: (() => void) | undefined;
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    const sync = () => { for (const notify of listeners) notify(); };
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEY) { volatileMode = null; sync(); }
    };
    const media = window.matchMedia(REDUCED_QUERY);
    window.addEventListener(MOTION_PREFERENCE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    if (typeof media.addEventListener === "function") media.addEventListener("change", sync);
    else media.addListener(sync);
    disconnect = () => {
      window.removeEventListener(MOTION_PREFERENCE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
      if (typeof media.removeEventListener === "function") media.removeEventListener("change", sync);
      else media.removeListener(sync);
    };
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) { disconnect?.(); disconnect = undefined; }
  };
}

export function useMotionPreference() {
  const value = useSyncExternalStore(subscribe, readSnapshot, () => serverSnapshot);
  return { ...value, setMode: setMotionMode };
}
