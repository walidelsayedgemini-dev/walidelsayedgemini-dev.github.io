import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Lenis from "lenis";
import { I18nProvider, useI18n } from "./i18n";
import { Boot, Cursor, ScrollProgress } from "./components/Chrome";
import { Hero, Nav } from "./components/Hero";
import { Stats } from "./components/Stats";
import { Services } from "./components/Services";
import { Work } from "./components/Work";
import { Stack } from "./components/Sections";
import { About, Contact } from "./components/AboutContact";
import { Journey } from "./components/Journey";
import { Proof } from "./components/Proof";
import { withModuleFallback } from "./lib/optional-module";
const Cosmos = lazy(() => withModuleFallback<ComponentType>(() => import("./components/Cosmos"), () => null));
const Palette = lazy(() => import("./components/Palette").then((m) => ({ default: m.Palette })));
import { SideDots, useFx } from "./components/Extras";
import { usePrefersReduced } from "./lib/util";
import { useMotionPreference } from "./lib/motion";
import { SOFT_EASE, easeOutCubic } from "./lib/motion-profile";

function DeferredCosmos({ enabled }: { enabled: boolean }) {
  const { effectiveMode } = useMotionPreference();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled || effectiveMode === "off") {
      setReady(false);
      return;
    }
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setReady(true), { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setReady(true), 400);
    return () => clearTimeout(id);
  }, [enabled, effectiveMode]);
  return (
    <>
      <div className="ambient-sky" aria-hidden="true" />
      {ready && effectiveMode !== "off" && <Suspense fallback={null}><Cosmos /></Suspense>}
    </>
  );
}

function Shell() {
  const { t, lang } = useI18n();
  const reduced = usePrefersReduced();
  const { effectiveMode } = useMotionPreference();
  const [booted, setBooted] = useState(() => {
    try { return reduced || sessionStorage.getItem("booted") === "1"; } catch { return reduced; }
  });
  const [heroReady, setHeroReady] = useState(booted);
  const onBootExit = useCallback(() => setHeroReady(true), []);
  useFx();
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState(false);

  const onBootDone = useCallback(() => {
    try { sessionStorage.setItem("booted", "1"); } catch { /* Storage can be disabled. */ }
    setBooted(true);
  }, []);
  const flash = useCallback(() => {
    setToast(true);
    setTimeout(() => setToast(false), 1800);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = effectiveMode;
  }, [effectiveMode]);

  useEffect(() => {
    if (reduced) {
      setBooted(true);
      setHeroReady(true);
    }
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ duration: 0.85, easing: easeOutCubic, smoothWheel: true, syncTouch: false });
    (window as unknown as { __lenis: Lenis }).__lenis = lenis;
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, [reduced]);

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
      <DeferredCosmos enabled={heroReady} />
      <div className="grain" aria-hidden />
      <Cursor />
      <ScrollProgress />
      {!booted && <Boot onDone={onBootDone} onExit={onBootExit} />}
      {booted && <SideDots />}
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
        <Hero ready={heroReady} />
        <Stats />
        <Work />
        <Services />
        <Proof />
        <Stack />
        <About />
        <Journey />
        <Contact onCopied={flash} />
      </main>
      <AnimatePresence>{palette && (
          <Suspense fallback={null}>
            <Palette onClose={() => setPalette(false)} onCopied={flash} />
          </Suspense>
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

export default function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  );
}
