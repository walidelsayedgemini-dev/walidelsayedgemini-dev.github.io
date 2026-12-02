import { useEffect, useRef, useState, type ReactNode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { I18nProvider, useI18n, type Lang } from "../i18n";

export type IslandName = "stats" | "work" | "services" | "proof" | "stack" | "journey";
type IslandComponent = (props: Record<string, never>) => ReactNode;
type IslandRoot = { root: Root; hydrated: boolean };
type ReplayableEvent = CustomEvent<string> & { __walidReplay?: boolean };

const roots = new Map<IslandName, IslandRoot>();
const pending = new Map<IslandName, Promise<void>>();
const failed = new Set<IslandName>();
const isPrerender = () => Boolean((globalThis as typeof globalThis & { __WALID_SSR__?: boolean }).__WALID_SSR__);
const loaders: Record<IslandName, () => Promise<IslandComponent>> = {
  stats: () => import("../components/Stats").then(({ Stats }) => Stats),
  work: () => import("../components/Work").then(({ Work }) => Work),
  services: () => import("../components/Services").then(({ Services }) => Services),
  proof: () => import("../components/Proof").then(({ Proof }) => Proof),
  stack: () => import("../components/Sections").then(({ Stack }) => Stack),
  journey: () => import("../components/Journey").then(({ Journey }) => Journey),
};

function IslandApp({ Component, lang, onReady }: { Component: IslandComponent; lang: Lang; onReady: () => void }) {
  // Parent passive effects run after the section's listeners are installed. A
  // resolved module import alone is not enough to replay an early interaction.
  useEffect(onReady, [onReady]);
  return <I18nProvider initialLang={lang} syncDocument={false}><Component /></I18nProvider>;
}

export function loadIsland(name: IslandName, container?: HTMLElement): Promise<void> {
  if (roots.get(name)?.hydrated) return Promise.resolve();
  const existing = pending.get(name);
  if (existing) return existing;
  const target = container ?? document.querySelector<HTMLElement>(`[data-deferred-island="${name}"]`);
  if (!target) return Promise.resolve();
  const task = loaders[name]().then((Component) => new Promise<void>((resolve) => {
    if (!target.isConnected) { resolve(); return; }
    const html = target.innerHTML;
    const lang: Lang = target.dataset.islandLang === "ar" ? "ar" : "en";
    const onReady = () => {
      const entry = roots.get(name);
      if (entry) entry.hydrated = true;
      target.dataset.islandState = "hydrated";
      target.removeAttribute("aria-busy");
      failed.delete(name);
      resolve();
    };
    const root = hydrateRoot(target, <IslandApp Component={Component} lang={lang} onReady={onReady} />, {
      onUncaughtError: () => {
        // Optional section code may fail, but never discard its readable server
        // content and native demo/case-study/source/download links.
        queueMicrotask(() => {
          root.unmount();
          roots.delete(name);
          target.innerHTML = html;
          target.dataset.islandState = "failed";
          target.removeAttribute("aria-busy");
          failed.add(name);
          resolve();
        });
      },
    });
    roots.set(name, { root, hydrated: false });
  })).catch(() => {
    failed.add(name);
    target.dataset.islandState = "failed";
    target.removeAttribute("aria-busy");
  }).finally(() => { pending.delete(name); });
  pending.set(name, task);
  return task;
}

export function DeferredIsland({ name, children }: { name: IslandName; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { lang } = useI18n();
  const [server] = useState<{ html: string; lang: Lang } | null>(() => {
    if (typeof document === "undefined" || isPrerender()) return null;
    const existing = document.querySelector<HTMLElement>(`[data-deferred-island="${name}"]`);
    return { html: existing?.innerHTML ?? "", lang: existing?.dataset.islandLang === "ar" ? "ar" : "en" };
  });

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const start = (explicit = false) => {
      if (!explicit && failed.has(name)) return;
      void loadIsland(name, container);
    };
    const near = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { start(); near.disconnect(); }
    }, { rootMargin: "600px 0px" });
    near.observe(container);
    const onIntent = (event: Event) => {
      if ((event.target as Element | null)?.closest?.("a,button,input,select,textarea,summary,.card")) start(true);
    };
    // Typing can finish before the optional module arrives. Preserve the latest
    // native value and replay it into the now-controlled input after hydration.
    const inputValues = new Map<number, string>();
    let inputReplayPending = false;
    const onInput = (event: Event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || !container.contains(input) || roots.get(name)?.hydrated) return;
      const index = Array.from(container.querySelectorAll("input")).indexOf(input);
      inputValues.set(index, input.value);
      if (inputReplayPending) return;
      inputReplayPending = true;
      void loadIsland(name, container).then(() => {
        inputReplayPending = false;
        if (!roots.get(name)?.hydrated) return;
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
        for (const [index, value] of inputValues) {
          const control = container.querySelectorAll<HTMLInputElement>("input")[index];
          if (!control || !setter) continue;
          // Update React's tracked value before using the native setter, so the
          // replayed input is recognized even if hydration preserved its DOM value.
          control.value = value === "" ? " " : "";
          setter.call(control, value);
          control.dispatchEvent(new Event("input", { bubbles: true }));
        }
        inputValues.clear();
      });
    };
    // Preserve the first button/card action even on a slow network. Native links keep
    // their browser behavior and do not depend on downloading the optional code.
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("a")) return;
      const button = target?.closest<HTMLButtonElement>("button");
      const action = button ?? target?.closest<HTMLElement>(".card");
      if (!action || !container.contains(action) || roots.get(name)?.hydrated) return;
      const selector = button ? "button" : ".card";
      const index = Array.from(container.querySelectorAll(selector)).indexOf(action);
      event.preventDefault();
      event.stopPropagation();
      container.setAttribute("aria-busy", "true");
      void loadIsland(name, container).then(() => {
        if (roots.get(name)?.hydrated) container.querySelectorAll<HTMLElement>(selector)[index]?.click();
      });
    };
    container.addEventListener("pointerdown", onIntent, { passive: true });
    container.addEventListener("focusin", onIntent);
    container.addEventListener("click", onClick, true);
    container.addEventListener("input", onInput, true);
    const onLanguage = () => { if (!roots.get(name)?.hydrated) start(true); };
    window.addEventListener("languagechange", onLanguage);
    const onHash = () => {
      if (name !== "work") return;
      const galleryUrl = new URL(location.href);
      const galleryIntent = /^#(?:p\/[\w-]+|project-[\w-]+|work)$/.test(galleryUrl.hash)
        || galleryUrl.searchParams.has("work")
        || galleryUrl.searchParams.has("q");
      if (galleryIntent) start(true);
    };
    window.addEventListener("hashchange", onHash);
    onHash();
    const onProjectOpen = (event: Event) => {
      if (name !== "work") return;
      const custom = event as ReplayableEvent;
      if (custom.__walidReplay || roots.get(name)?.hydrated) return;
      void loadIsland(name, container).then(() => {
        if (!roots.get(name)?.hydrated) return;
        const replay = new CustomEvent<string>("open-project", { detail: custom.detail }) as ReplayableEvent;
        replay.__walidReplay = true;
        window.dispatchEvent(replay);
      });
    };
    window.addEventListener("open-project", onProjectOpen);
    return () => {
      near.disconnect();
      container.removeEventListener("pointerdown", onIntent);
      container.removeEventListener("focusin", onIntent);
      container.removeEventListener("click", onClick, true);
      container.removeEventListener("input", onInput, true);
      window.removeEventListener("languagechange", onLanguage);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("open-project", onProjectOpen);
    };
  }, [name]);

  if (server !== null) return <div ref={ref} data-deferred-island={name} data-island-state="ssr" data-island-lang={server.lang} dangerouslySetInnerHTML={{ __html: server.html }} />;
  return <div ref={ref} data-deferred-island={name} data-island-state="ssr" data-island-lang={lang}>{children}</div>;
}
