import { Component, type ReactNode } from "react";
import { useDialogFocus } from "../lib/dialog";
import { useI18n } from "../i18n";
import { useRef } from "react";

export function ModuleFailure({ onClose }: { onClose: () => void }) {
  const { lang } = useI18n();
  const panel = useRef<HTMLDivElement>(null);
  useDialogFocus(panel, onClose);
  return (
    <div className="module-failure-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={panel} className="module-failure" role="dialog" aria-modal="true" aria-labelledby="module-failure-title" tabIndex={-1}>
        <h2 id="module-failure-title">{lang === "ar" ? "تعذّر تحميل هذه النافذة" : "This panel could not load"}</h2>
        <p>{lang === "ar" ? "الموقع ما زال متاحًا. تحقق من الاتصال أو حدّث الصفحة للحصول على آخر نسخة." : "The rest of the site is still available. Check your connection or refresh to get the latest version."}</p>
        <button className="btn primary" onClick={() => window.location.reload()}>{lang === "ar" ? "تحديث الصفحة" : "Refresh page"}</button>
        <button className="btn ghost" onClick={onClose}>{lang === "ar" ? "إغلاق" : "Close"}</button>
      </div>
    </div>
  );
}

/** Optional chunk failures (offline/stale deployments) must never blank the portfolio. */
export class ModuleBoundary extends Component<{ children: ReactNode; onClose: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <ModuleFailure onClose={this.props.onClose} /> : this.props.children; }
}
