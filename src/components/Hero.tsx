import { Mark } from "./Mark";
import { extra, hasJourney } from "../data/extra";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, Search, Languages, Menu, X, Sun, Moon, Volume2, VolumeX, Download, Mail } from "lucide-react";
import { useTheme, useSound } from "../lib/prefs";
import { useMotionPreference } from "../lib/motion";
import { useI18n, type Key } from "../i18n";
import { asset, scrollToId, GithubIcon, usePrefersReduced, useMedia } from "../lib/util";
import { gh } from "../data/github";
import { SOFT_EASE } from "../lib/motion-profile";

export const SECTIONS: { id: string; key: Key }[] = [
  { id: "work", key: "nav.work" },
  { id: "services", key: "nav.services" },
  { id: "stack", key: "nav.stack" },
  { id: "about", key: "nav.about" },
  ...(hasJourney ? [{ id: "journey", key: "nav.journey" as Key }] : []),
  { id: "contact", key: "nav.contact" },
];

function Logo() {
  const { effectiveMode } = useMotionPreference();
  return (
    <a href="#top" className="logo" onClick={(e) => (e.preventDefault(), scrollToId("top"))} aria-label="Walid Sayed">
      <Mark size={32} animate={effectiveMode === "full"} id="nav" />
      <span>walid.sayed</span>
    </a>
  );
}

export function Nav({ openPalette }: { openPalette: () => void }) {
  const { t, lang, setLang } = useI18n();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const { theme, toggle: toggleTheme } = useTheme();
  const { on: sfx, toggle: toggleSfx } = useSound();
  const reduced = usePrefersReduced();
  const burger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    document.body.classList.add("locked");
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    const main = document.querySelector<HTMLElement>("main");
    const previous = document.activeElement as HTMLElement | null;
    if (main) main.inert = true;
    sheet.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setMenu(false); return; }
      if (event.key !== "Tab") return;
      const items = [burger.current, ...Array.from(sheet.current?.querySelectorAll<HTMLElement>("a,button") ?? [])].filter((item): item is HTMLElement => !!item);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      else if (!items.includes(document.activeElement as HTMLElement)) { event.preventDefault(); first?.focus(); }
    };
    const desktop = window.matchMedia("(min-width: 901px)");
    const onResize = () => { if (desktop.matches) setMenu(false); };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      document.body.classList.remove("locked");
      if (main) main.inert = false;
      if (document.documentElement.style.overflow !== "hidden") lenis?.start();
      previous?.focus({ preventScroll: true });
    };
  }, [menu]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id === "top" ? "" : e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    const observed = new Set<Element>();
    const scan = () => ["top", ...SECTIONS.map(s => s.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !observed.has(el)) { observed.add(el); io.observe(el); }
    });
    scan();
    const mo = new MutationObserver(scan);
    // Only a replaced section/shell can change its navigation target. Mutations
    // inside search results, counters and dialogs need no section scan.
    const main = document.querySelector("main");
    if (main) {
      mo.observe(main, { childList: true });
      main.querySelectorAll("[data-deferred-island]").forEach((shell) => mo.observe(shell, { childList: true }));
    }
    return () => {
      window.removeEventListener("scroll", on);
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <header className={`nav${solid ? " solid" : ""}`}>
      <Logo />
      <nav className="nav-links" aria-label={lang === "ar" ? "أقسام الموقع" : "Page sections"}>
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className={active === s.id ? "on" : ""} aria-current={active === s.id ? "location" : undefined} onClick={(e) => (e.preventDefault(), scrollToId(s.id))}>
            {t(s.key)}
          </a>
        ))}
      </nav>
      <div className="nav-tools">
        <a className="chip-btn cv-btn" aria-label={lang === "ar" ? "تنزيل السيرة الذاتية" : "Download CV"} href={asset(extra.cvUrl[lang])} target="_blank" rel="noreferrer" download>
          <Download size={14} />
          <span>{t("nav.cv")}</span>
        </a>
        <button className="chip-btn" onClick={openPalette} aria-label={t("nav.search")}>
          <Search size={14} />
          <span className="lbl">{t("nav.search")}</span>
          <kbd>Ctrl K</kbd>
        </button>
        <button className="chip-btn" onClick={() => setLang(lang === "en" ? "ar" : "en")} aria-label={lang === "en" ? "اقرأ بالعربية" : "Read in English"}>
          <Languages size={14} />
          <span>{lang === "en" ? "عربي" : "EN"}</span>
        </button>
        <button className="chip-btn icon" onClick={toggleSfx} aria-label={t("nav.sound")} aria-pressed={sfx} title={t("nav.sound")}>
          {sfx ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <button className="chip-btn icon" onClick={toggleTheme} aria-label={t("nav.theme")} title={t("nav.theme")}>
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>
        <button ref={burger} className="chip-btn burger" onClick={() => setMenu((m) => !m)} aria-label={lang === "ar" ? "القائمة" : "Menu"} aria-expanded={menu} aria-controls="mobile-navigation">
          {menu ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>
      <div ref={sheet} id="mobile-navigation" className={`sheet${menu ? " open" : ""}`} aria-hidden={!menu} inert={!menu}>
        <nav aria-label={lang === "ar" ? "التنقل على الموبايل" : "Mobile navigation"}>
          {SECTIONS.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? "location" : undefined}
              style={{ transitionDelay: `${menu && !reduced ? 35 + i * 30 : 0}ms` }}
              onClick={(e) => (e.preventDefault(), setMenu(false), setTimeout(() => scrollToId(s.id), 60))}
            >
              <small className="mono">0{i + 1}</small>
              {t(s.key)}
            </a>
          ))}
        </nav>
        <div className="sheet-foot">
          <a href={gh.profile.html_url} target="_blank" rel="noreferrer">
            <GithubIcon /> GitHub
          </a>
          <button onClick={toggleTheme}>
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />} {t("nav.theme")}
          </button>
          <button onClick={toggleSfx} aria-pressed={sfx}>
            {sfx ? <Volume2 size={14} /> : <VolumeX size={14} />} {t("nav.sound")}
          </button>
          <button onClick={() => (setMenu(false), openPalette())}>
            <Search size={14} /> {t("nav.search")}
          </button>
        </div>
      </div>
    </header>
  );
}

function Split({ text, delay = 0 }: { text: string; delay?: number }) {
  const reduced = usePrefersReduced();
  const { lang } = useI18n();
  // Arabic letters join each other, so animate whole words instead of single characters.
  const chars = lang === "ar" ? [text] : Array.from(text);
  return (
    <>
      {chars.map((c, i) => (
        <motion.span
          className="ch"
          key={i + c}
          initial={reduced ? false : { y: "105%", rotate: 3 }}
          animate={{ y: 0, rotate: 0 }}
          transition={reduced ? { duration: 0, delay: 0 } : { delay: delay + i * 0.025, duration: 0.65, ease: SOFT_EASE }}
        >
          {c}
        </motion.span>
      ))}
    </>
  );
}

export function Hero({ ready }: { ready: boolean }) {
  const { t, num, lang } = useI18n();
  const { effectiveMode } = useMotionPreference();
  const desktop = useMedia("(min-width: 901px)");
  const parallax = effectiveMode === "full" && desktop;
  const still = effectiveMode !== "full";
  const d = 0.04;
  const stage = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start start", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 38, mass: 0.4 });
  const fade = useTransform(progress, [0, 0.65, 1], [1, 1, 0.3]);
  const lift = useTransform(progress, [0, 1], [0, -32]);
  const lift2 = useTransform(progress, [0, 1], [0, 20]);
  const ring = "FULL-STACK · MOBILE · REACT · TYPESCRIPT · FLUTTER · NODE · ";
  return (
    <section className="hero" id="top" ref={stage}>
      <div className="hero-fade" />
      <div className="wrap hero-grid" style={{ width: "100%" }}>
        <motion.div className="hero-copy" style={{ opacity: parallax ? fade : 1, y: parallax ? lift : 0 }}>
          <motion.div
            className="hero-kick"
            initial={still ? false : { opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: still ? 0 : 0.05, duration: still ? 0 : 0.3 }}
          >
            <span className="dot-live" /> <span>{t("hero.kicker")}</span>
          </motion.div>
          <h1 className="name" aria-label={`${t("hero.first")} ${t("hero.last")}`} key={lang}>
            <span className="row">{ready && <Split text={t("hero.first")} delay={d} />}</span>
            <span className="row outline">{ready && <Split text={t("hero.last")} delay={d + 0.12} />}</span>
          </h1>
          <motion.div
            className="role-line"
            initial={still ? false : { opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: still ? 0 : 0.3, duration: still ? 0 : 0.55, ease: SOFT_EASE }}
          >
            <span className="slash">//</span> <span className="role-fixed">{t("hero.role")}</span>
          </motion.div>
          <motion.p
            className="hero-intro"
            initial={still ? false : { opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: still ? 0 : 0.38, duration: still ? 0 : 0.55, ease: SOFT_EASE }}
          >
            {t("hero.intro")}
          </motion.p>
          <p className="hero-proof">
            <span><strong>{num(9)}</strong> {t("hero.badge")}</span>
            <span className="hero-proof__divider" aria-hidden="true">·</span>
            <span><strong>{num(3)}</strong> {t("hero.demos")}</span>
          </p>
          <motion.div
            className="cta-row"
            initial={still ? false : { opacity: 0, y: 10 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: still ? 0 : 0.46, duration: still ? 0 : 0.55, ease: SOFT_EASE }}
          >
            <a className="btn primary" href="#work" onClick={(e) => (e.preventDefault(), scrollToId("work"))}>
              {t("hero.cta1")} <ArrowDown size={16} />
            </a>
            <a className="btn ghost" href="#contact" onClick={(e) => (e.preventDefault(), scrollToId("contact"))}>
              <Mail size={16} /> {t("hero.cta3")}
            </a>
            <a className="btn text" href={asset(extra.cvUrl[lang])} target="_blank" rel="noreferrer" download>
              <Download size={16} /> {t("hero.cta2")}
            </a>
          </motion.div>
        </motion.div>
        <motion.div className="hero-visual" style={{ y: parallax ? lift2 : 0, opacity: parallax ? fade : 1 }}>

        <motion.div
          className="portrait"
          initial={still ? false : { opacity: 0, scale: 0.975, y: 14 }}
          animate={ready ? { opacity: 1, scale: 1, y: 0 } : {}}
          transition={{ delay: still ? 0 : 0.12, duration: still ? 0 : 0.75, ease: SOFT_EASE }}
        >
          <svg className="ring-text" viewBox="0 0 400 400" aria-hidden>
            <defs>
              <path id="circ" d="M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0" />
            </defs>
            <text>
              <textPath href="#circ">{ring.repeat(2)}</textPath>
            </text>
          </svg>
          <div className="frame">
            <img src={asset("img/walid.webp")} alt="Walid Sayed" width={460} height={460} fetchPriority="high" />
            <div className="tint" />
          </div>
          <div className="portrait-stars" aria-hidden="true"><i /><i /><i /></div>
        </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
