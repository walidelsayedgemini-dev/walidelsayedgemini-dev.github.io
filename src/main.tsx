// The server-rendered stack must remain responsive without hydrating its island.
import "./components/stack.css";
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
import "./deferred-islands.css";
import "./components/work-controls.css";
import "./components/proof.css";
import "./chapters.css";
import App from "./App";

const syncVisibility = () => { document.documentElement.toggleAttribute("data-page-hidden", document.hidden); };
document.addEventListener("visibilitychange", syncVisibility);
syncVisibility();

const root = document.getElementById("root")!;
const app = <StrictMode><App /></StrictMode>;
// React reads deterministic server snapshots; the prepaint CSS preferences on
// <html> must never be reset, especially OS reduced motion and a saved light theme.
if (root.dataset.ssrLang && root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
