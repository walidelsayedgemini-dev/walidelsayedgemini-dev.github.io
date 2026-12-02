import { useEffect, useRef, useState } from "react";
import { useInView, useMotionValue, useSpring, animate, type MotionProps } from "framer-motion";
import { getEffectiveMotionMode, useMotionPreference } from "./motion";
import { SOFT_EASE, easeOutCubic, sectionScrollDuration } from "./motion-profile";

// This repository is a GitHub user site at the origin root. A relative ./ URL
// breaks when React renders on /ar/ or history changes without a page reload.
export const asset = (p: string) => `/${p.replace(/^\/+/, "")}`;

export function usePrefersReduced() {
  const { effectiveMode } = useMotionPreference();
  return effectiveMode !== "full";
}

/** Reveal immediately in Lite/Off, including when the preference changes mid-animation. */
export function useReveal(y = 30, duration = 0.8, margin: NonNullable<MotionProps["viewport"]>["margin"] = "-8%") {
  const reduced = usePrefersReduced();
  return (delay = 0): MotionProps => ({
    initial: reduced ? false : { opacity: 0, y: Math.min(y, 24) },
    animate: reduced ? { opacity: 1, y: 0 } : undefined,
    whileInView: reduced ? undefined : { opacity: 1, y: 0 },
    viewport: { once: true, margin },
    transition: reduced ? { duration: 0, delay: 0 } : { duration: Math.min(duration, 0.65), delay: Math.min(delay, 0.18), ease: SOFT_EASE },
  });
}

/** A small damped response, never raw pointer transforms or touch-device tilt. */
export function useSoftTilt<T extends HTMLElement>(angle = 4) {
  const ref = useRef<T>(null);
  const reduced = usePrefersReduced();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 150, damping: 28, mass: 0.7 });
  const sy = useSpring(ry, { stiffness: 150, damping: 28, mass: 0.7 });
  useEffect(() => {
    if (!reduced) return;
    rx.jump(0); ry.jump(0); sx.jump(0); sy.jump(0);
  }, [reduced, rx, ry, sx, sy]);
  const reset = () => { rx.set(0); ry.set(0); };
  const move = (event: React.PointerEvent<T>) => {
    if (reduced || event.pointerType === "touch" || !ref.current) return;
    const bounds = ref.current.getBoundingClientRect();
    const x = Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5));
    const y = Math.max(-0.5, Math.min(0.5, (event.clientY - bounds.top) / bounds.height - 0.5));
    ry.set(x * angle); rx.set(-y * angle);
  };
  return { ref, move, reset, style: { rotateX: reduced ? 0 : sx, rotateY: reduced ? 0 : sy, transformPerspective: 1400 } };
}

export function useMedia(q: string) {
  // SSR and the first hydration render intentionally use the conservative
  // mobile snapshot; the real viewport is applied in the effect below.
  const [v, setV] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setV(m.matches);
    m.addEventListener("change", f);
    f();
    return () => m.removeEventListener("change", f);
  }, [q]);
  return v;
}

export function stableCurrentYear() {
  const ssr = typeof document !== "undefined" ? document.getElementById("root")?.dataset.ssrYear : undefined;
  return ssr && /^\d{4}$/.test(ssr) ? ssr : String(new Date().getUTCFullYear());
}

/** Counts from 0 to `to` when the element scrolls into view. */
export function useCountUp(to: number, duration = 1.8) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  // Complete static HTML shows the actual fact, including when a chunk fails;
  // the visible count-up still starts through the motion effect below.
  const [val, setVal] = useState(to);
  const reduced = usePrefersReduced();
  useEffect(() => mv.on("change", (v) => setVal(Math.round(v))), [mv]);
  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setVal(to);
      return;
    }
    const c = animate(mv, to, { duration, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [inView, to, duration, mv, reduced]);
  return { ref, val: reduced ? to : val };
}

export function timeAgo(iso: string, lang: "en" | "ar") {
  const s = Math.max(1, (Date.now() - new Date(iso).getTime()) / 1000);
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [30, "day"],
    [12, "month"],
  ];
  let v = s;
  let u: Intl.RelativeTimeFormatUnit = "second";
  for (const [step, name] of units) {
    u = name;
    if (v < step) break;
    v /= step;
    u = "year";
  }
  return new Intl.RelativeTimeFormat(lang === "ar" ? "ar-EG" : "en", { numeric: "auto" }).format(-Math.floor(v), u);
}

export function fmtDay(iso: string, lang: "en" | "ar", opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return new Date(iso).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { ...opts, timeZone: "UTC" });
}

export const scrollToId = (id: string, onComplete?: () => void) => {
  const el = document.getElementById(id);
  if (!el) return;
  // Materialize deferred sections once, before measuring: no second scroll or landing jump.
  document.documentElement.classList.add("sections-ready");
  const top = el.getBoundingClientRect().top;
  const lenis = (window as unknown as { __lenis?: { resize(): void; scrollTo: (t: Element | number, o?: object) => void } }).__lenis;
  const reduced = getEffectiveMotionMode() !== "full";
  const offset = -(parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(el, {
      offset,
      immediate: reduced,
      duration: sectionScrollDuration(top + offset),
      easing: easeOutCubic,
      onComplete,
    });
  } else {
    el.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
    onComplete?.();
  }
};
export function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.02 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.09 24 12.07Z" />
    </svg>
  );
}
