(() => {
  "use strict";

  const VIEWER_SELECTOR = "[data-image-viewer]";
  const interactiveAncestor = (element) => element.parentElement?.closest("a, button, [role=button]");
  let overlay;
  let returnFocus;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let drag;

  const labels = (host) => ({
    zoom: host.dataset.imageZoomLabel || "Zoom image",
    close: host.dataset.imageCloseLabel || "Close image",
    in: host.dataset.imageZoomInLabel || "Zoom in",
    out: host.dataset.imageZoomOutLabel || "Zoom out",
    reset: host.dataset.imageResetLabel || "Reset zoom",
  });

  const modeForViewport = (host) => host.dataset.imageMobile && window.matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop";
  const activeMode = (host) => host.dataset.imageMode === "mobile" || host.dataset.imageMode === "desktop" ? host.dataset.imageMode : modeForViewport(host);
  const modeText = (host, mode, key) => host.dataset[`image${mode === "mobile" ? "Mobile" : "Desktop"}${key}`] || host.dataset[`image${key}`] || "";

  function makeButton(className, text, label) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.setAttribute("aria-label", label);
    return button;
  }

  function updateModeText(host, mode) {
    const image = host.querySelector("img");
    const caption = host.querySelector("figcaption");
    if (image) image.alt = modeText(host, mode, "Alt");
    if (caption && host.dataset.imageMobileCaption) caption.textContent = modeText(host, mode, "Caption");
    host.querySelectorAll("[data-image-mode]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.imageMode === mode));
    });
  }

  function applyMode(host, mode) {
    const image = host.querySelector("img");
    const source = host.querySelector("source");
    if (!image) return;
    const mobile = host.dataset.imageMobile;
    if (mode === "mobile" && mobile) {
      if (source) {
        source.media = "all";
        source.srcset = mobile;
      }
      image.src = mobile;
    } else if (mode === "desktop") {
      if (source) source.media = "not all";
      image.src = host.dataset.imageDesktop || image.src;
    } else {
      if (source) {
        source.media = mobile ? "(max-width: 760px)" : "not all";
        source.srcset = mobile || "";
      }
      image.src = host.dataset.imageDesktop || image.src;
    }
    host.dataset.imageMode = mode;
    updateModeText(host, mode === "auto" ? modeForViewport(host) : mode);
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.className = "image-viewer__overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "image-viewer-title");
    overlay.innerHTML = `
      <div class="image-viewer__dialog" data-image-dialog tabindex="-1">
        <div class="image-viewer__toolbar">
          <p class="image-viewer__title" id="image-viewer-title"></p>
          <div class="image-viewer__tools" role="group" aria-label="Image controls">
            <button type="button" class="image-viewer__control" data-image-out aria-label="Zoom out">−</button>
            <button type="button" class="image-viewer__control" data-image-reset aria-label="Reset zoom">100%</button>
            <button type="button" class="image-viewer__control" data-image-in aria-label="Zoom in">+</button>
            <button type="button" class="image-viewer__control image-viewer__close" data-image-close aria-label="Close image">×</button>
          </div>
        </div>
        <div class="image-viewer__canvas" data-image-canvas>
          <img class="image-viewer__zoom-image" data-image-zoom-image alt="" draggable="false">
        </div>
        <p class="image-viewer__caption" data-image-zoom-caption></p>
        <p class="image-viewer__hint" data-image-hint>Use +/− or pinch to zoom; drag when enlarged.</p>
      </div>`;
    document.body.appendChild(overlay);

    const close = () => closeOverlay();
    overlay.querySelector("[data-image-close]")?.addEventListener("click", close);
    overlay.querySelector("[data-image-out]")?.addEventListener("click", () => setScale(scale - 0.5));
    overlay.querySelector("[data-image-in]")?.addEventListener("click", () => setScale(scale + 0.5));
    overlay.querySelector("[data-image-reset]")?.addEventListener("click", () => setScale(1));
    overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
    overlay.querySelector("[data-image-canvas]")?.addEventListener("wheel", (event) => {
      event.preventDefault();
      setScale(scale + (event.deltaY < 0 ? 0.25 : -0.25));
    }, { passive: false });
    const zoomImage = overlay.querySelector("[data-image-zoom-image]");
    zoomImage?.addEventListener("pointerdown", (event) => {
      if (scale <= 1) return;
      zoomImage.setPointerCapture?.(event.pointerId);
      drag = { x: event.clientX, y: event.clientY, offsetX, offsetY };
      zoomImage.classList.add("is-dragging");
    });
    zoomImage?.addEventListener("pointermove", (event) => {
      if (!drag) return;
      offsetX = drag.offsetX + event.clientX - drag.x;
      offsetY = drag.offsetY + event.clientY - drag.y;
      paint();
    });
    const endDrag = () => { drag = undefined; zoomImage?.classList.remove("is-dragging"); };
    zoomImage?.addEventListener("pointerup", endDrag);
    zoomImage?.addEventListener("pointercancel", endDrag);
    return overlay;
  }

  function setScale(next) {
    scale = Math.max(1, Math.min(4, Math.round(next * 4) / 4));
    if (scale === 1) { offsetX = 0; offsetY = 0; }
    paint();
  }

  function paint() {
    if (!overlay) return;
    const image = overlay.querySelector("[data-image-zoom-image]");
    const reset = overlay.querySelector("[data-image-reset]");
    if (image) image.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})`;
    if (reset) reset.textContent = `${Math.round(scale * 100)}%`;
    overlay.toggleAttribute("data-image-zoomed", scale > 1);
  }

  function openOverlay(host) {
    const source = host.querySelector("img");
    if (!source) return;
    const node = ensureOverlay();
    const ar = document.documentElement.lang === "ar";
    node.querySelector(".image-viewer__tools")?.setAttribute("aria-label", ar ? "أدوات الصورة" : "Image controls");
    const help = node.querySelector("[data-image-hint]");
    if (help) help.textContent = ar ? "كبّر أو صغّر بالأزرار. بعد التكبير، اسحب الصورة أو حرّكها بالأسهم." : "Use the buttons to zoom. When enlarged, drag the image or pan with the arrow keys.";
    const copy = labels(host);
    returnFocus = document.activeElement;
    const image = node.querySelector("[data-image-zoom-image]");
    const title = node.querySelector(".image-viewer__title");
    const caption = node.querySelector("[data-image-zoom-caption]");
    const close = node.querySelector("[data-image-close]");
    const mode = activeMode(host);
    const selectedSrc = host.dataset.imageMode === "mobile" ? host.dataset.imageMobile : host.dataset.imageMode === "desktop" ? host.dataset.imageDesktop : source.currentSrc || source.src;
    if (image) {
      image.src = selectedSrc;
      image.alt = modeText(host, mode, "Alt") || source.alt || "Project screenshot";
    }
    if (title) title.textContent = host.dataset.imageTitle || image.alt;
    if (caption) caption.textContent = modeText(host, mode, "Caption") || host.dataset.imageCaption || "";
    if (close) close.setAttribute("aria-label", copy.close);
    node.querySelector("[data-image-in]")?.setAttribute("aria-label", copy.in);
    node.querySelector("[data-image-out]")?.setAttribute("aria-label", copy.out);
    node.querySelector("[data-image-reset]")?.setAttribute("aria-label", copy.reset);
    scale = 1; offsetX = 0; offsetY = 0; paint();
    node.hidden = false;
    document.documentElement.classList.add("image-viewer-open");
    close?.focus();
  }

  function closeOverlay() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.documentElement.classList.remove("image-viewer-open");
    const focus = returnFocus;
    returnFocus = undefined;
    if (focus && typeof focus.focus === "function") focus.focus();
  }

  function onKeydown(event) {
    if (!overlay || overlay.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeOverlay();
      return;
    }
    if (event.key === "+" || event.key === "=") { event.preventDefault(); setScale(scale + 0.5); }
    else if (event.key === "-" || event.key === "_") { event.preventDefault(); setScale(scale - 0.5); }
    else if (event.key === "0") { event.preventDefault(); setScale(1); }
    if (scale > 1 && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      event.preventDefault(); event.stopPropagation();
      if (event.key === "ArrowLeft") offsetX += 40;
      if (event.key === "ArrowRight") offsetX -= 40;
      if (event.key === "ArrowUp") offsetY += 40;
      if (event.key === "ArrowDown") offsetY -= 40;
      paint();
    }
    if (event.key === "Tab") {
      const focusable = [...overlay.querySelectorAll("button")].filter((item) => !item.disabled);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }

  function upgrade(host) {
    if (host.dataset.imageViewerReady) return;
    host.dataset.imageViewerReady = "true";
    host.dataset.imageMode = "auto";
    host.querySelectorAll("[data-image-mode]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        applyMode(host, button.dataset.imageMode || "auto");
      });
    });
    applyMode(host, "auto");
    const ancestor = interactiveAncestor(host);
    if (ancestor) {
      host.dataset.imageEmbedded = "true";
      return;
    }
    const button = makeButton("image-viewer__zoom", "⌕", labels(host).zoom);
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openOverlay(host);
    });
    host.appendChild(button);
  }

  function init() {
    document.querySelectorAll(VIEWER_SELECTOR).forEach(upgrade);
    document.addEventListener("keydown", onKeydown, true);
    document.addEventListener("portfolio:image-viewer", (event) => {
      if (event.detail instanceof Element && event.detail.matches(VIEWER_SELECTOR)) upgrade(event.detail);
    });
    window.matchMedia("(max-width: 760px)").addEventListener("change", () => {
      document.querySelectorAll(VIEWER_SELECTOR).forEach(host => {
        if (host.dataset.imageMode === "auto") updateModeText(host, modeForViewport(host));
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
  window.ImageViewer = { open: openOverlay, close: closeOverlay };
})();
