import { createElement } from "react";
import { renderToString } from "react-dom/server";

/** Build-time rendering only. No browser, listeners, network or persisted state. */
export async function renderReactHome(server, lang) {
  const { default: App } = await server.ssrLoadModule("/src/App.tsx");
  const keys = ["window", "document", "localStorage", "location"];
  const previous = new Map(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  const storage = { getItem: (key) => key === "lang" ? lang : key === "motion" ? "lite" : null };
  try {
    globalThis.window = { localStorage: storage, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }) };
    globalThis.document = { documentElement: { dataset: { theme: "dark" } }, addEventListener() {}, removeEventListener() {} };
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
