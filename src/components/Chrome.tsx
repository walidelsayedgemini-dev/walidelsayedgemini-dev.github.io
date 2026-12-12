import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useI18n } from "../i18n";
import { Mark } from "./Mark";
import { useMotionPreference } from "../lib/motion";
import { SOFT_EASE, dampingFactor } from "../lib/motion-profile";

/* ---------------- Preloader: the monogram draws itself ---------------- */
export function Boot({ onDone, onExit }: { onDone: () => void; onExit?: () => void }) {
  const { t } = useI18n();
  const [exit, setExit] = useState(false);
  useEffect(() => {
    document.body.classList.add("locked");
    const t = window.setTimeout(() => setExit(true), 1350);
    const skip = () => setExit(true);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      document.body.classList.remove("locked");
    };
  }, []);
  useEffect(() => {
    if (!exit) return;
    onExit?.();
    const id = window.setTimeout(() => {
      document.body.classList.remove("locked");
      onDone();
    }, 450);
    return () => clearTimeout(id);
  }, [exit, onDone, onExit]);
  return (
    <motion.div
      className="boot"
      initial={{ opacity: 1 }}
      animate={{ opacity: exit ? 0 : 1, scale: exit ? 1.015 : 1 }}
      transition={{ duration: 0.45, ease: SOFT_EASE }}
      role="status"
      aria-label="Loading"
    >
      <div className="boot-halo" />
      <div className="boot-stack">
        <Mark size={120} animate id="boot" />
        <motion.div className="boot-name notranslate" translate="no" lang="en" dir="ltr" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15, ease: SOFT_EASE }}>
          WALID SAYED
        </motion.div>
        <motion.div className="boot-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.28 }}>
          {t("boot.sub")}
        </motion.div>
        <div className="boot-line2"><motion.span initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: 0.65, delay: 0.25, ease: SOFT_EASE }} /></div>
      </div>
    </motion.div>
  );
}
/* ---------------- Custom cursor ---------------- */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const { effectiveMode } = useMotionPreference();
  useEffect(() => {
    if (effectiveMode !== "full" || !window.matchMedia("(pointer: fine)").matches) return;
    document.body.classList.add("has-cursor");
    let x = -100,
      y = -100,
      rx = -100,
      ry = -100,
      raf = 0,
      previousTime = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x = e.clientX;
      y = e.clientY;
      const hot = !!(e.target as HTMLElement)?.closest?.("a,button,[data-hot],input,select,textarea,summary");
      ring.current?.classList.toggle("hot", hot);
      if (!raf && !document.hidden) { previousTime = 0; raf = requestAnimationFrame(loop); }
    };
    const loop = (time: number) => {
      raf = 0;
      const blend = dampingFactor(previousTime ? time - previousTime : 16.67);
      previousTime = time;
      rx += (x - rx) * blend;
      ry += (y - ry) * blend;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.1) raf = requestAnimationFrame(loop);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      previousTime = 0;
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
    return () => {
      document.body.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(raf);
    };
  }, [effectiveMode]);
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden />
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}

/* ---------------- Scroll progress ---------------- */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const sx = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  const { effectiveMode } = useMotionPreference();
  return <motion.div className="progress" style={{ scaleX: effectiveMode === "off" ? scrollYProgress : sx }} aria-hidden />;
}

/* ---------------- Marquee ---------------- */
export function Marquee({ items, reverse }: { items: { name: string; repos?: number }[]; reverse?: boolean }) {
  const row = (k: string) =>
    items.map((it, i) => (
      <span className="marquee-item" key={k + i}>
        <span>
          {it.name}
          {it.repos ? <em>×{it.repos}</em> : null}
        </span>
      </span>
    ));
  return (
    <div className={`marquee${reverse ? " rev" : ""}`} aria-hidden>
      <div className="marquee-track">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}

export function Presence({ children }: { children: React.ReactNode }) {
  return <AnimatePresence>{children}</AnimatePresence>;
}
