import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { SECTIONS } from "./Hero";
import { scrollToId } from "../lib/util";
import { useMotionPreference } from "../lib/motion";
/* right-edge section index */
export function SideDots() {
  const { t, lang } = useI18n();
  const [active, setActive] = useState("top");
  const ids = ["top", ...SECTIONS.map((s) => s.id)];
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    const observed = new Set<Element>();
    const scan = () => ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el && !observed.has(el)) { observed.add(el); io.observe(el); }
    });
    scan();
    const mo = new MutationObserver(scan);
    const main = document.querySelector("main");
    if (main) {
      mo.observe(main, { childList: true });
      main.querySelectorAll("[data-deferred-island]").forEach((shell) => mo.observe(shell, { childList: true }));
    }
    return () => { io.disconnect(); mo.disconnect(); };
  }, []); // eslint-disable-line
  return (
    <nav className="dots" aria-label={lang === "ar" ? "فهرس الأقسام" : "Section index"}>
      {ids.map((id) => (
        <button key={id} className={active === id ? "on" : ""} onClick={() => scrollToId(id)} aria-current={active === id ? "location" : undefined} aria-label={id === "top" ? (lang === "ar" ? "أعلى الصفحة" : "Top of page") : t(SECTIONS.find((s) => s.id === id)!.key)}>
          <span>{id === "top" ? "00" : t(SECTIONS.find((s) => s.id === id)!.key)}</span>
          <i />
        </button>
      ))}
    </nav>
  );
}
/* scroll reveal for headings + magnetic buttons (fine pointers only) */
export function useFx() {
  const { effectiveMode } = useMotionPreference();
  useEffect(() => {
    if (effectiveMode !== "full") {
      document.documentElement.classList.remove("fx");
      return;
    }
    document.documentElement.classList.add("fx");
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.2 },
    );
    const selector = ".h2:not(.in), .kicker:not(.in), .lead:not(.in), .big:not(.in)";
    const scan = (root: ParentNode) => {
      if (root instanceof Element && root.matches(selector)) io.observe(root);
      root.querySelectorAll(selector).forEach((node) => io.observe(node));
    };
    scan(document);
    const mo = new MutationObserver((records) => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node instanceof Element) scan(node);
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    let off = () => {};
    if (effectiveMode === "full" && window.matchMedia("(pointer: fine)").matches) {
      let active: HTMLElement | null = null;
      let target: HTMLElement | null = null;
      let x = 0, y = 0, raf = 0;
      const clear = () => {
        if (active) { active.style.translate = ""; active.classList.remove("mag"); }
        active = null;
      };
      const update = () => {
        raf = 0;
        if (active !== target) clear();
        active = target;
        if (!active) return;
        const r = active.getBoundingClientRect();
        const dx = Math.max(-3, Math.min(3, (x - (r.left + r.width / 2)) * 0.07));
        const dy = Math.max(-2, Math.min(2, (y - (r.top + r.height / 2)) * 0.09));
        active.classList.add("mag");
        active.style.translate = `${dx}px ${dy}px`;
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        target = (e.target as HTMLElement)?.closest?.(".btn, .social, .mail-big") as HTMLElement | null;
        if (!target && !active) return;
        x = e.clientX; y = e.clientY;
        if (!raf && !document.hidden) raf = requestAnimationFrame(update);
      };
      const leave = () => { cancelAnimationFrame(raf); raf = 0; target = null; clear(); };
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      document.addEventListener("visibilitychange", leave);
      off = () => {
        leave();
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
        document.removeEventListener("visibilitychange", leave);
      };
    }
    return () => {
      io.disconnect();
      mo.disconnect();
      off();
      document.documentElement.classList.remove("fx");
      document.querySelectorAll<HTMLElement>(".mag").forEach((element) => {
        element.style.translate = "";
        element.classList.remove("mag");
      });
    };
  }, [effectiveMode]);
}
