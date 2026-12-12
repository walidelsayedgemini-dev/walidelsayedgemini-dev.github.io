import { useRef, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Lock, X } from "lucide-react";
import { useI18n } from "../i18n";
import { projectData, type Project } from "../data/projects";
import { asset, usePrefersReduced } from "../lib/util";
import { useDialogFocus } from "../lib/dialog";
import "./project-modal.css";
import { SOFT_EASE } from "../lib/motion-profile";

type ProjectModalProps = {
  p: Project;
  onClose: () => void;
  getReturnFocus: () => HTMLElement | null;
  storyHref: string;
  onStoryOpen: (event: ReactMouseEvent<HTMLAnchorElement>) => void;
};

export function ProjectModal({ p, onClose, getReturnFocus, storyHref, onStoryOpen }: ProjectModalProps) {
  const { t, pick, lang } = useI18n();
  const reduced = usePrefersReduced();
  const repo = projectData(p);
  const dialogRef = useRef<HTMLDivElement>(null);
  const featured = Boolean(p.role);
  const tryLabel = lang === "ar" ? "جرّب المشروع" : "Try project";
  useDialogFocus(dialogRef, onClose, getReturnFocus);

  const source = repo.private ? (
    <a className="quick-look-link quick-look-link--secondary" href="#contact">
      <Lock size={14} aria-hidden="true" /> {t("work.private")}
    </a>
  ) : (
    <a className="quick-look-link quick-look-link--secondary" href={repo.url} target="_blank" rel="noreferrer">
      {t("work.repo")} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );

  return createPortal(
    <motion.div
      className="quick-look-backdrop"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? { opacity: 1 } : { opacity: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: SOFT_EASE }}
      onMouseDown={onClose}
      data-testid="project-modal-backdrop"
    >
      <motion.div
        className="quick-look"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={pick(p.name)}
        aria-labelledby={`project-modal-title-${p.id}`}
        tabIndex={-1}
        style={{ ["--c" as string]: p.color }}
        initial={reduced ? false : { y: 16, scale: 0.99, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={reduced ? { opacity: 1 } : { y: 8, scale: 0.995, opacity: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.28, ease: SOFT_EASE }}
        onMouseDown={(event) => event.stopPropagation()}
        data-testid="project-modal"
        data-project-id={p.id}
        data-featured={featured ? "true" : "false"}
        data-lenis-prevent
      >
        <button className="quick-look-close" type="button" onClick={onClose} aria-label={t("modal.close")} data-testid="project-modal-close">
          <X size={18} aria-hidden="true" />
        </button>

        <figure className={`quick-look-media${featured ? " quick-look-media--responsive" : ""}`}>
          <picture>
            {featured && p.shotM && <source media="(max-width: 760px)" srcSet={asset(p.shotM)} width="300" height="649" />}
            <img
              src={asset(featured ? (p.shot ?? p.cover) : p.cover)}
              alt={featured ? (lang === "ar" ? `لقطة شاشة متجاوبة من ${pick(p.name)}` : `${pick(p.name)} responsive product screenshot`) : ""}
              width={featured && p.shot ? 1100 : 1280}
              height={featured && p.shot ? 656 : 800}
            />
          </picture>
          <figcaption>{featured ? (lang === "ar" ? "لقطة شاشة حقيقية متجاوبة من المنتج" : "Real responsive product screenshot") : pick(p.kind)}</figcaption>
        </figure>

        <div className="quick-look-body">
          <div className="card-kind">{pick(p.kind)}</div>
          <h2 id={`project-modal-title-${p.id}`} className="notranslate" translate="no">{pick(p.name)}</h2>

          {featured ? (
            <p className="quick-look-role"><span>{t("work.role")}:</span> {pick(p.role!)}</p>
          ) : (
            <p className="quick-look-description">{pick(p.desc)}</p>
          )}

          <div className="quick-look-actions">
            {p.live && (
              <a className="quick-look-link quick-look-link--primary" href={p.live} target="_blank" rel="noreferrer">
                {tryLabel} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {featured && (
              <a className="quick-look-link quick-look-link--secondary" href={storyHref} onClick={onStoryOpen} data-testid="project-modal-story-link">
                {lang === "ar" ? "اقرأ دراسة الحالة كاملة" : "Read full case study"} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {!featured && source}
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
