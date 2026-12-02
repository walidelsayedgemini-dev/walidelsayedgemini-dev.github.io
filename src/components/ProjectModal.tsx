import { useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Lock, X } from "lucide-react";
import { useI18n } from "../i18n";
import { projectData, type Project } from "../data/projects";
import { highlights } from "../data/highlights";
import { caseStudies } from "../data/case-studies";
import { LANG_COLORS, fmtBytes } from "../data/github";
import { asset, fmtDay, GithubIcon, usePrefersReduced } from "../lib/util";
import { useDialogFocus } from "../lib/dialog";
import { CaseOverview, StudyNextSteps } from "./CaseReading";
import { buildGalleryUrl, parseGalleryLocation, isGalleryProjectId } from "../lib/gallery-location";
import "../../public/case-reading.css";
import { CaseStudy } from "./CaseStudy";
import { SOFT_EASE } from "../lib/motion-profile";

export function ProjectModal({ p, onClose }: { p: Project; onClose: () => void }) {
  const { t, pick, lang, num } = useI18n();
  const reduced = usePrefersReduced();
  const d = projectData(p);
  const dialogRef = useRef<HTMLDivElement>(null);
  const items = highlights[p.id] ?? [];
  const study = caseStudies[p.id];
  const hasCaseStudy = Boolean(study);
  const gallery = parseGalleryLocation();
  const context = new URLSearchParams();
  if (gallery.filter !== "all") context.set("work", gallery.filter);
  if (gallery.query) context.set("q", gallery.query);
  const returnHref = buildGalleryUrl({ lang, filter: gallery.filter, query: gallery.query, includeQuery: true, anchorId: isGalleryProjectId(p.id) ? p.id : null });
  useDialogFocus(dialogRef, onClose);

  const total = Object.values(d.languages).reduce((a, b) => a + b, 0) || 1;
  const langs = Object.entries(d.languages)
    .sort((a, b) => b[1] - a[1])
    .filter(([, b]) => b / total >= 0.01)
    .slice(0, 5);

  return createPortal(
    <motion.div className="pm-back" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: reduced ? 1 : 0 }} transition={reduced ? { duration: 0 } : { duration: 0.24, ease: SOFT_EASE }} onMouseDown={onClose}>
      <motion.div
        className="pm"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={pick(p.name)}
        tabIndex={-1}
        style={{ ["--c" as string]: p.color }}
        initial={reduced ? false : { y: 16, scale: 0.99, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={reduced ? { opacity: 1 } : { y: 8, scale: 0.995, opacity: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.28, ease: SOFT_EASE }}
        onMouseDown={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <button className="pm-x" onClick={onClose} aria-label={t("modal.close")}>
          <X size={18} />
        </button>

        {!study && <div className="pm-media">
          <img src={asset(p.cover)} alt="" width={1280} height={800} />
          <span className="pm-cap">{pick(p.kind)}</span>
        </div>}

        <div className="pm-body">
          <div className="card-kind">{pick(p.kind)}</div>
          <h3>{pick(p.name)}</h3>
          {study && p.live ? <CaseOverview lang={lang} reading={study.reading} live={p.live} /> : <p className="pm-desc">{pick(p.desc)}</p>}
          <div className="pm-actions">
            {p.live && !study && (
              <a className="btn primary" href={p.live} target="_blank" rel="noreferrer">
                {t("work.live")} <ArrowUpRight size={16} />
              </a>
            )}
            {d.private ? (
              <span className="btn ghost dis">
                <Lock size={14} /> {t("work.private")}
              </span>
            ) : (
              <a className="btn ghost" href={d.url} target="_blank" rel="noreferrer">
                <GithubIcon width={15} height={15} /> {t("work.repo")}
              </a>
            )}
          </div>

          {hasCaseStudy && <CaseStudy p={p} />}

          {items.length > 0 && !hasCaseStudy && (
            <>
              <h4>{t("modal.highlights")}</h4>
              <ul className="pm-list">
                {items.map((h, i) => (
                  <motion.li key={i} initial={reduced ? false : { opacity: 0, x: lang === "ar" ? 14 : -14 }} animate={{ opacity: 1, x: 0 }} transition={reduced ? { duration: 0 } : { delay: 0.12 + i * 0.07 }}>
                    {pick(h)}
                  </motion.li>
                ))}
              </ul>
            </>
          )}

          <h4>{t("modal.stack")}</h4>
          <div className="tags">
            {p.tags.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>

          <h4>{t("modal.facts")}</h4>
          <div className="pm-facts">
            <div>
              <b>{num(d.commits)}</b>
              <small>{t("work.commits")}</small>
            </div>
            <div>
              <b>{fmtDay(d.createdAt, lang, { month: "short", day: "numeric" })}</b>
              <small>{t("modal.first")}</small>
            </div>
            <div>
              <b>{fmtBytes(total)}</b>
              <small>{t("modal.size")}</small>
            </div>
          </div>
          <div className="pm-langs" aria-label={t("modal.langs")}>
            {langs.map(([n, b]) => (
              <span key={n} style={{ flexGrow: b, background: LANG_COLORS[n] ?? "#64748b" }} title={`${n} ${Math.round((b / total) * 100)}%`} />
            ))}
          </div>
          <div className="pm-langs-l">
            {langs.map(([n, b]) => (
              <span key={n}>
                <i style={{ background: LANG_COLORS[n] ?? "#64748b" }} />
                {n} <em>{Math.round((b / total) * 100)}%</em>
              </span>
            ))}
          </div>

          {study && <StudyNextSteps lang={lang} id={p.id} reading={study.reading} context={context} returnHref={returnHref} />}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
