import { useCallback, useEffect, useState } from "react";

export type MotionMode = "full" | "lite" | "off";

const STORAGE_KEY = "motion";
export const MOTION_PREFERENCE_EVENT = "motionpreferencechange";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
let volatileMode: MotionMode | null = null;

const isMotionMode = (value: unknown): value is MotionMode => value === "full" || value === "lite" || value === "off";

/** Start lightweight; expensive decoration is an explicit, persistent visitor choice. */
export function getMotionMode(): MotionMode {
  if (typeof window === "undefined") return "lite";
  if (volatileMode) return volatileMode;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isMotionMode(saved) ? saved : "lite";
  } catch {
    return "lite";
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

/** Suitable for non-React consumers that need the initial effective mode. */
export function getInitialEffectiveMotionMode(): MotionMode {
  return getEffectiveMotionMode(getMotionMode());
}

/** Persist a choice and notify subscribers in this tab. */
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

interface MotionSnapshot {
  mode: MotionMode;
  effectiveMode: MotionMode;
}

function readSnapshot(): MotionSnapshot {
  const mode = getMotionMode();
  return { mode, effectiveMode: getEffectiveMotionMode(mode) };
}

/**
 * Shared motion setting for controls and animation systems.
 * `mode` is the user's saved choice; `effectiveMode` includes the OS override.
 */
export function useMotionPreference(): {
  mode: MotionMode;
  setMode: (mode: MotionMode) => void;
  effectiveMode: MotionMode;
} {
  const [snapshot, setSnapshot] = useState<MotionSnapshot>(readSnapshot);

  useEffect(() => {
    const sync = () => setSnapshot(readSnapshot());
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEY) {
        volatileMode = null;
        sync();
      }
    };
    const media = window.matchMedia(REDUCED_QUERY);

    window.addEventListener(MOTION_PREFERENCE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    if (typeof media.addEventListener === "function") media.addEventListener("change", sync);
    else media.addListener(sync);
    sync();

    return () => {
      window.removeEventListener(MOTION_PREFERENCE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
      if (typeof media.removeEventListener === "function") media.removeEventListener("change", sync);
      else media.removeListener(sync);
    };
  }, []);

  const setMode = useCallback((mode: MotionMode) => {
    setMotionMode(mode);
    setSnapshot(readSnapshot());
  }, []);

  return { mode: snapshot.mode, setMode, effectiveMode: snapshot.effectiveMode };
}
