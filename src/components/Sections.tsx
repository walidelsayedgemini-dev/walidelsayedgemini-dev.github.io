import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useI18n } from "../i18n";
import { gh, totalBytes, LANG_COLORS, fmtBytes } from "../data/github";
import { techCloud, skillGroups } from "../data/projects";
import { usePrefersReduced } from "../lib/util";
const ALIAS: Record<string, string> = { "Node.js / Express": "Express" };
const count = (name: string) => techCloud.find((t) => t.name === (ALIAS[name] ?? name))?.repos;
export const STACK_PREVIEW_COUNT = 2;

export const stackPreview = (items: string[]) => ({
  preview: items.slice(0, STACK_PREVIEW_COUNT),
  remainder: items.slice(STACK_PREVIEW_COUNT),
});
/* ---------------------------------- SKILLS ---------------------------------- */
export function Stack() {
  const { t, num, pick, lang } = useI18n();
  const reduced = usePrefersReduced();
  const barRef = useRef<HTMLDivElement>(null);
  const barIn = useInView(barRef, { once: true, margin: "-10%" });
  const top = gh.languages.slice(0, 7);
  const rest = gh.languages.slice(7).reduce((a, l) => a + l.bytes, 0);
  const segs = [...top.map((l) => ({ ...l, color: LANG_COLORS[l.name] ?? "#64748b" })), { name: t("stack.other"), bytes: rest, color: "#475569" }];
  return (
    <section className="stack" id="stack">
      <div className="wrap">
        <div className="kicker">{t("stack.kicker")}</div>
        <h2 className="h2">{t("stack.title")}</h2>
        <p className="lead">{t("stack.sub")}</p>
        <div className="skills">
          {skillGroups.map((g, i) => (
            <div
              className="skill-group"
              key={g.title.en}
            >
              <h3>
                <span className="mono">0{i + 1}</span> {pick(g.title)}
              </h3>
              {(() => {
                const { preview, remainder } = stackPreview(g.items);
                const renderItems = (items: string[]) => (
                  <ul>
                    {items.map((it) => {
                      const c = count(it);
                      return (
                        <li key={it} className="ltr">
                          {it}
                          {c ? <em>×{c}</em> : null}
                        </li>
                      );
                    })}
                  </ul>
                );
                return (
                  <div className="skill-group__tools">
                    <div className="skill-group__preview" data-stack-preview>
                      {renderItems(preview)}
                    </div>
                    {/* Only one remainder list is exposed at a given width. Do not try to force
                        closed native details content visible on desktop: browsers suppress it. */}
                    <div className="skill-group__desktop-rest">{renderItems(remainder)}</div>
                    <details className="skill-group__more" data-stack-more>
                      <summary>
                        <span className="stack-when-closed">{lang === "ar"
                          ? `عرض ${num(remainder.length)} أدوات أخرى`
                          : `Show ${num(remainder.length)} more tools`}</span>
                        <span className="stack-when-open">{lang === "ar" ? "عرض أقل" : "Show fewer tools"}</span>
                      </summary>
                      {renderItems(remainder)}
                    </details>
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
        <div className="stack-distribution">
          <div className="bar-head">
            <span>{t("stack.bar")}</span>
            <span className="mono ltr">
              {fmtBytes(totalBytes)} · {num(gh.languages.length)} {t("stats.langs")}
            </span>
          </div>
          <div ref={barRef}>
            <motion.div
              className="langbar"
              role="img"
              aria-label="Language share"
              initial={reduced ? false : { clipPath: "inset(0 100% 0 0 round 14px)" }}
              animate={reduced || barIn ? { clipPath: "inset(0 0% 0 0 round 14px)" } : {}}
              transition={reduced ? { duration: 0 } : { duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {segs.map((s, i) => {
                const pct = (s.bytes / totalBytes) * 100;
                return (
                  <div key={s.name} className="seg" style={{ background: s.color, flexGrow: s.bytes }} title={`${s.name} — ${fmtBytes(s.bytes)}`} data-i={i}>
                    {pct > 6 && <span>{s.name}</span>}
                  </div>
                );
              })}
            </motion.div>
          </div>
          <div className="legend">
            {segs.map((s) => (
              <div className="legend-row" key={s.name}>
                <i style={{ background: s.color }} />
                <span>{s.name}</span>
                <span className="pct ltr">{((s.bytes / totalBytes) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
