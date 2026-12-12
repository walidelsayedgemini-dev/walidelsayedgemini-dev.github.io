import { useEffect, useRef, type RefObject } from "react";

const stack: HTMLElement[] = [];
let savedOverflow = "";
let savedPage: HTMLElement | null = null;
let savedInert = false;
const lenis = () => (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;

/** Contain focus, including overlapping exit/enter animations between two dialogs. */
export function useDialogFocus(root: RefObject<HTMLElement | null>, onClose: () => void, getReturnFocus?: () => HTMLElement | null) {
  const close = useRef(onClose);
  close.current = onClose;
  const returnFocus = useRef(getReturnFocus);
  returnFocus.current = getReturnFocus;
  useEffect(() => {
    const dialog = root.current;
    if (!dialog) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (stack.length === 0) {
      savedOverflow = document.documentElement.style.overflow;
      savedPage = document.querySelector<HTMLElement>("main");
      savedInert = savedPage?.inert ?? false;
      if (savedPage) savedPage.inert = true;
      document.documentElement.style.overflow = "hidden";
      lenis()?.stop();
    }
    stack.push(dialog);
    const focusables = () => Array.from(dialog.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,video[controls],[tabindex="0"]'))
      .filter((element) => !element.hidden && !element.closest("[hidden],[inert]") && element.getClientRects().length > 0);
    (dialog.querySelector<HTMLElement>("input,button") ?? dialog).focus();
    const onKey = (event: KeyboardEvent) => {
      if (stack.at(-1) !== dialog) return;
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close.current(); return; }
      if (event.key !== "Tab") return;
      const items = focusables();
      const first = items[0], last = items[items.length - 1];
      if (!first) { event.preventDefault(); dialog.focus(); return; }
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const index = stack.lastIndexOf(dialog);
      if (index >= 0) stack.splice(index, 1);
      if (stack.length > 0) return;
      document.documentElement.style.overflow = savedOverflow;
      if (savedPage) savedPage.inert = savedInert;
      savedPage = null;
      lenis()?.start();
      const target = returnFocus.current?.() ?? previous;
      const focusTarget = target?.isConnected && !target.closest("[inert]")
        ? target : document.querySelector<HTMLElement>(".nav button, .nav a");
      focusTarget?.focus({ preventScroll: true });
      // A native history traversal may move focus to body just after cleanup.
      if (returnFocus.current) requestAnimationFrame(() => {
        if (!stack.length && document.activeElement === document.body && focusTarget?.isConnected)
          focusTarget.focus({ preventScroll: true });
      });
    };
  }, [root]);
}
