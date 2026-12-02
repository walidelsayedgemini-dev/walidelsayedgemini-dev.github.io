import { useEffect, useRef } from "react";
import "./image-viewer.css";
import { useI18n } from "../i18n";
import { asset } from "../lib/util";
import type { Project } from "../data/projects";

type ResponsiveImageViewerProps = {
  p: Project;
  alt?: string;
  mobileAlt?: string;
  caption?: string;
  mobileCaption?: string;
  className?: string;
  eager?: boolean;
};

/**
 * Native-first paired screenshot markup. The <picture> media query is the
 * source of truth, so a desktop/mobile pair never downloads both images.
 * public/image-viewer.js adds mode buttons and zoom only after this markup is usable.
 */
export function ResponsiveImageViewer({
  p,
  alt,
  mobileAlt,
  caption,
  mobileCaption,
  className = "",
  eager = false,
}: ResponsiveImageViewerProps) {
  const { pick, lang } = useI18n();
  const figure = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!document.querySelector("script[data-image-viewer-loader]")) {
      const script = document.createElement("script");
      script.src = "/image-viewer.js";
      script.dataset.imageViewerLoader = "1";
      document.head.appendChild(script);
    }
    // Already-loaded script: initialize only this newly mounted figure.
    if (figure.current) document.dispatchEvent(new CustomEvent("portfolio:image-viewer", { detail: figure.current }));
  }, []);
  const desktop = asset(p.shot ?? p.cover);
  const mobile = p.shotM ? asset(p.shotM) : undefined;
  const projectName = pick(p.name);
  const imageAlt = alt ?? `${projectName} — ${lang === "ar" ? "لقطة شاشة من المشروع" : "project screenshot"}`;
  const imageCaption = caption ?? pick(p.kind);
  const classes = ["image-viewer", className].filter(Boolean).join(" ");

  return (
    <figure
      ref={figure}
      className={classes}
      data-image-viewer
      data-image-desktop={desktop}
      data-image-mobile={mobile ?? ""}
      data-image-alt={imageAlt}
      data-image-mobile-alt={mobileAlt ?? imageAlt}
      data-image-caption={imageCaption}
      data-image-mobile-caption={mobileCaption ?? imageCaption}
      data-image-zoom-label={lang === "ar" ? `تكبير صورة ${projectName}` : `Zoom ${projectName} screenshot`}
      data-image-close-label={lang === "ar" ? "إغلاق الصورة" : "Close image"}
      data-image-zoom-in-label={lang === "ar" ? "تكبير" : "Zoom in"}
      data-image-zoom-out-label={lang === "ar" ? "تصغير" : "Zoom out"}
      data-image-reset-label={lang === "ar" ? "الحجم الأصلي" : "Reset zoom"}
      data-image-mode-label={lang === "ar" ? "نسخة الصورة" : "Image version"}
      data-image-desktop-label={lang === "ar" ? "سطح المكتب" : "Desktop"}
      data-image-mobile-label={lang === "ar" ? "الموبايل" : "Mobile"}
    >
      <picture>
        {mobile && <source media="(max-width: 760px)" srcSet={mobile} width="300" height="649" />}
        <img
          className="image-viewer__image"
          src={desktop}
          alt={imageAlt}
          width={p.shot ? 1100 : 1280}
          height={p.shot ? 656 : 800}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding="async"
        />
      </picture>
      {mobile && (
        <div className="image-viewer__modes" role="group" aria-label={lang === "ar" ? "نسخة الصورة" : "Image version"}>
          <button type="button" data-image-mode="desktop" aria-pressed="true">{lang === "ar" ? "سطح المكتب" : "Desktop"}</button>
          <button type="button" data-image-mode="mobile" aria-pressed="false">{lang === "ar" ? "الموبايل" : "Mobile"}</button>
        </div>
      )}
      {imageCaption && <figcaption className="image-viewer__caption">{imageCaption}</figcaption>}
    </figure>
  );
}
