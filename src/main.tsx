import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./fonts.css";
import "./index.css";
import "./light.css";
import "./pro.css";
import "./stellar.css";
import "./enhancements.css";
import "./logo-motion.css";
import "./performance.css";
import App from "./App";
import { getInitialEffectiveMotionMode } from "./lib/motion";

const syncVisibility = () => { document.documentElement.toggleAttribute("data-page-hidden", document.hidden); };
document.addEventListener("visibilitychange", syncVisibility);
syncVisibility();

const root = document.getElementById("root")!;
const app = <StrictMode><App /></StrictMode>;
let savedLang: string | null = null;
let sound = false;
try { savedLang = localStorage.getItem("lang"); sound = localStorage.getItem("sfx") === "1"; } catch { /* Optional preferences. */ }
const queryLang = new URLSearchParams(location.search).get("lang");
const initialLang = queryLang === "ar" || queryLang === "en" ? queryLang : /^\/ar(?:\/|$)/.test(location.pathname) ? "ar" : savedLang === "ar" || savedLang === "en" ? savedLang : navigator.language.toLowerCase().startsWith("ar") ? "ar" : "en";
const canHydrate = root.dataset.ssrLang === initialLang && getInitialEffectiveMotionMode() === "lite" && document.documentElement.dataset.theme !== "light" && !sound;
if (canHydrate) hydrateRoot(root, app);
else createRoot(root).render(app);
