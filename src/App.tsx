import { openCvPicker } from "./lib/cv-picker";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type Lenis from "lenis";
import { I18nProvider, useI18n } from "./i18n";
import { Cursor, ScrollProgress } from "./components/Chrome";
import { Hero, Nav } from "./components/Hero";
import { About, Contact } from "./components/AboutContact";
import { withModuleFallback } from "./lib/optional-module";
const Cosmos = lazy(() => withModuleFallback<ComponentType>(() => import("./components/Cosmos"), () => null));
const Palette = lazy(() => import("./components/Palette").then((m) => ({ default: m.Palette })));
import { ModuleBoundary } from "./components/ModuleBoundary";
import { SideDots, useFx } from "./components/Extras";
import { scrollToId, usePrefersReduced } from "./lib/util";
import { commitInitialMotionPreference, getEffectiveMotionMode, useMotionPreference } from "./lib/motion";
import { commitInitialPreferenceSnapshot } from "./lib/prefs";
import { SOFT_EASE, easeOutCubic } from "./lib/motion-profile";
import { DeferredIsland, type IslandName } from "./lib/deferred-island";

type ServerIslands = Partial<Record<IslandName, ReactNode>>;

function DeferredCosmos() {
  const { effectiveMode } = useMotionPreference();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (effectiveMode !== "full") {
      setReady(false);
      return;
    }
    // Never compete with first paint; Lite/Off keep the original CSS star sky.
    let idle = 0;
    let timer = 0;
    const cancel = () => { clearTimeout(timer); timer = 0; if (idle) window.cancelIdleCallback(idle); idle = 0; };
    const schedule = () => {
      cancel();
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(() => { if (!document.hidden) setReady(true); }, { timeout: 1500 });
        else setReady(true);
      }, 1200);
    };
    document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => { cancel(); document.removeEventListener("visibilitychange", schedule); };
  }, [effectiveMode]);
  return (
    <>
      <div className="ambient-sky" aria-hidden="true" />
      {ready && effectiveMode === "full" && <Suspense fallback={null}><Cosmos /></Suspense>}
    </>
  );
}

function Shell({ islands }: { islands?: ServerIslands }) {
  const { t, lang } = useI18n();
  const reduced = usePrefersReduced();
  const { effectiveMode } = useMotionPreference();
  useFx();
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closePalette = useCallback(() => setPalette(false), []);
  const flash = useCallback(() => {
    setToast(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(false), 1800);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    document.documentElement.dataset.motion = getEffectiveMotionMode();
  }, [effectiveMode]);

  useEffect(() => {
    let observer: MutationObserver | null = null;
    let frame = 0;
    const sync = () => {
      observer?.disconnect(); observer = null;
      cancelAnimationFrame(frame);
      if (location.hash !== "#cv-downloads" || document.getElementById("cv-downloads")) return;
      const main = document.querySelector("main");
      if (!main) return;
      observer = new MutationObserver(() => {
        if (!document.getElementById("cv-downloads")) return;
        observer?.disconnect(); observer = null;
        frame = requestAnimationFrame(() => { if (location.hash === "#cv-downloads") openCvPicker(); });
      });
      observer.observe(main, { childList: true, subtree: true });
    };
    window.addEventListener("hashchange", sync);
    sync();
    return () => { cancelAnimationFrame(frame); observer?.disconnect(); window.removeEventListener("hashchange", sync); };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.toggleAttribute("data-motion-paused", !entry.isIntersecting);
    }, { rootMargin: "150px" });
    const animatedStages = document.querySelectorAll(".hero, .marquee");
    animatedStages.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      animatedStages.forEach((element) => element.removeAttribute("data-motion-paused"));
    };
  }, []);

  useEffect(() => {
    if (effectiveMode !== "full" || !window.matchMedia("(pointer: fine) and (min-width: 901px)").matches) return;
    let disposed = false;
    let loading = false;
    let lenis: Lenis | undefined;
    let raf = 0;
    const subscriptions: (() => void)[] = [];
    const wake = () => {
      if (lenis && !lenis.isStopped && !document.hidden && !raf) raf = requestAnimationFrame(loop);
    };
    const loop = (time: number) => {
      raf = 0;
      lenis?.raf(time);
      if (lenis?.isScrolling === "smooth") wake();
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (lenis?.isScrolling === "smooth") wake();
    };
    const removeIntent = () => {
      window.removeEventListener("wheel", start);
      window.removeEventListener("keydown", onKeyIntent);
      document.removeEventListener("pointerdown", onPointerIntent);
    };
    const start = () => {
      if (loading || disposed || document.hidden) return;
      loading = true;
      removeIntent();
      void import("lenis").then(({ default: SmoothScroll }) => {
        if (disposed) return;
        lenis = new SmoothScroll({ duration: 0.65, easing: easeOutCubic, smoothWheel: true, syncTouch: false });
        const originalScrollTo = lenis.scrollTo.bind(lenis);
        lenis.scrollTo = (...args: Parameters<Lenis["scrollTo"]>) => { originalScrollTo(...args); wake(); };
        subscriptions.push(lenis.on("virtual-scroll", wake), lenis.on("scroll", wake));
        (window as unknown as { __lenis: Lenis }).__lenis = lenis;
        if (document.body.classList.contains("locked") || document.documentElement.style.overflow === "hidden") lenis.stop();
        document.addEventListener("visibilitychange", onVisibility);
      }).catch(() => { /* Native scrolling stays usable if optional smoothing cannot load. */ });
    };
    const onKeyIntent = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) start();
    };
    const onPointerIntent = (event: PointerEvent) => {
      if ((event.target as Element)?.closest?.('a[href^="#"],.dots button')) start();
    };
    window.addEventListener("wheel", start, { passive: true });
    window.addEventListener("keydown", onKeyIntent);
    document.addEventListener("pointerdown", onPointerIntent, { passive: true });
    return () => {
      disposed = true;
      removeIntent();
      cancelAnimationFrame(raf);
      subscriptions.forEach((unsubscribe) => unsubscribe());
      document.removeEventListener("visibilitychange", onVisibility);
      lenis?.destroy();
      if ((window as unknown as { __lenis?: Lenis }).__lenis === lenis) delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, [effectiveMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      } else if (e.key === "/" && !e.isComposing && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target as HTMLElement)?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]')) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion={reduced ? "always" : "never"}>
      <DeferredCosmos />
      <div className="grain" aria-hidden />
      <Cursor />
      <ScrollProgress />
      <SideDots />
      <a className="skip" href="#main-content" onClick={(e) => {
        e.preventDefault();
        const main = document.getElementById("main-content");
        main?.focus({ preventScroll: true });
        main?.scrollIntoView({ behavior: "instant" });
      }}>
        {lang === "ar" ? "تخطّي إلى المحتوى" : "Skip to content"}
      </a>
      <Nav openPalette={() => setPalette(true)} />
      <main id="main-content" tabIndex={-1}>
        <Hero ready />
        <DeferredIsland name="work">{islands?.work}</DeferredIsland>
        <section id="experience" className="experience-chapter" aria-label={lang === "ar" ? "خبرتي" : "My experience"}>
          <About />
          <DeferredIsland name="journey">{islands?.journey}</DeferredIsland>
          <DeferredIsland name="services">{islands?.services}</DeferredIsland>
          <DeferredIsland name="proof">{islands?.proof}</DeferredIsland>
          <DeferredIsland name="stack">{islands?.stack}</DeferredIsland>
          <DeferredIsland name="stats">{islands?.stats}</DeferredIsland>
        </section>
        <Contact onCopied={flash} />
      </main>
      <AnimatePresence>{palette && (
        <ModuleBoundary onClose={closePalette}>
          <Suspense fallback={null}>
            <Palette onClose={closePalette} onCopied={flash} />
          </Suspense>
        </ModuleBoundary>
      )}</AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" aria-live="polite" initial={reduced ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduced ? { opacity: 1 } : { y: 6, opacity: 0 }} transition={reduced ? { duration: 0 } : { duration: 0.24, ease: SOFT_EASE }}>
            {t("contact.copied")}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

function CommitInitialPreferences() {
  useEffect(() => {
    commitInitialMotionPreference();
    commitInitialPreferenceSnapshot();
  }, []);
  return null;
}

export default function App({ islands }: { islands?: ServerIslands }) {
  return <I18nProvider><CommitInitialPreferences /><Shell islands={islands} /></I18nProvider>;
}
