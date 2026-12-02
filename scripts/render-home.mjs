import { createElement } from "react";
import { renderToString } from "react-dom/server";

/** Build-time rendering only. No browser, listeners, network or persisted state. */
export async function renderReactHome(server, lang) {
  const { default: App } = await server.ssrLoadModule("/src/ssr/HomeApp.tsx");
  const keys = ["window", "document", "localStorage", "location", "__WALID_SSR__"];
  const previous = new Map(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  const storage = { getItem: (key) => key === "lang" ? lang : key === "motion" ? "full" : null };
  try {
    globalThis.__WALID_SSR__ = true;
    globalThis.window = { localStorage: storage, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }) };
    globalThis.document = { documentElement: { dataset: { theme: "dark" } }, addEventListener() {}, removeEventListener() {}, getElementById() { return null; } };
    globalThis.localStorage = storage;
    globalThis.location = { pathname: lang === "ar" ? "/ar/" : "/", search: "", hash: "" };
    return renderToString(createElement(App));
  } finally {
    for (const key of keys) {
      const descriptor = previous.get(key);
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
}
