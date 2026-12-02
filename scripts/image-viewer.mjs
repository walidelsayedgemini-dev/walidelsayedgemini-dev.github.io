const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[char]));

/**
 * Render the same native-first paired viewer used by the React gallery.
 * `desktopSrc` and `mobileSrc` should already be rooted/prefixed for the page.
 * The <picture> source is selected before the image fetch; both direct links
 * remain available when JavaScript is disabled.
 */
export function renderResponsiveImageViewer({
  desktopSrc,
  mobileSrc,
  alt,
  mobileAlt = alt,
  caption = "",
  mobileCaption = caption,
  title = alt,
  desktopLabel = "Desktop",
  mobileLabel = "Mobile",
  desktopLinkLabel = "Open desktop screenshot",
  mobileLinkLabel = "Open mobile screenshot",
  modeLabel = "Image version",
  zoomLabel = "Zoom image",
  closeLabel = "Close image",
  zoomInLabel = "Zoom in",
  zoomOutLabel = "Zoom out",
  resetLabel = "Reset zoom",
  desktopWidth = 1100,
  desktopHeight = 656,
  mobileWidth = 300,
  mobileHeight = 649,
  className = "story-image-viewer",
}) {
  const mobile = mobileSrc || "";
  return `<figure class="image-viewer ${escapeHtml(className)}" data-image-viewer data-image-title="${escapeHtml(title)}" data-image-desktop="${escapeHtml(desktopSrc)}" data-image-mobile="${escapeHtml(mobile)}" data-image-alt="${escapeHtml(alt)}" data-image-mobile-alt="${escapeHtml(mobileAlt)}" data-image-caption="${escapeHtml(caption)}" data-image-mobile-caption="${escapeHtml(mobileCaption)}" data-image-zoom-label="${escapeHtml(zoomLabel)}" data-image-close-label="${escapeHtml(closeLabel)}" data-image-zoom-in-label="${escapeHtml(zoomInLabel)}" data-image-zoom-out-label="${escapeHtml(zoomOutLabel)}" data-image-reset-label="${escapeHtml(resetLabel)}" data-image-mode-label="${escapeHtml(modeLabel)}">
  <picture>
    ${mobile ? `<source media="(max-width: 760px)" srcset="${escapeHtml(mobile)}" width="${mobileWidth}" height="${mobileHeight}">` : ""}
    <img class="image-viewer__image" src="${escapeHtml(desktopSrc)}" width="${desktopWidth}" height="${desktopHeight}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">
  </picture>
  ${mobile ? `<div class="image-viewer__modes" role="group" aria-label="${escapeHtml(modeLabel)}"><button type="button" data-image-mode="desktop" aria-pressed="true">${escapeHtml(desktopLabel)}</button><button type="button" data-image-mode="mobile" aria-pressed="false">${escapeHtml(mobileLabel)}</button></div>` : ""}
  ${caption ? `<figcaption class="image-viewer__caption">${escapeHtml(caption)}</figcaption>` : ""}
  <nav class="image-viewer__native-links" aria-label="${escapeHtml(zoomLabel)}">
    <a href="${escapeHtml(desktopSrc)}" target="_blank" rel="noreferrer">${escapeHtml(desktopLinkLabel)}</a>
    ${mobile ? `<a href="${escapeHtml(mobile)}" target="_blank" rel="noreferrer">${escapeHtml(mobileLinkLabel)}</a>` : ""}
  </nav>
</figure>`;
}

/** Use this once in each standalone static page head/body after story.css. */
export function imageViewerScriptTag(assetPrefix = "/") {
  return `<script defer src="${escapeHtml(`${assetPrefix}image-viewer.js`)}"></script>`;
}

export { escapeHtml as escapeImageViewerHtml };
