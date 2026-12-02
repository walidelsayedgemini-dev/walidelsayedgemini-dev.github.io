import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useI18n } from "../i18n";
import { gh, LOGIN } from "../data/github";
import { techCloud, projects } from "../data/projects";
import { useCountUp, timeAgo, useReveal } from "../lib/util";
import { Marquee } from "./Chrome";

function Stat({ to, label, sub, i }: { to: number; label: string; sub: string; i: number }) {
  const { num } = useI18n();
  const { ref, val } = useCountUp(to);
  const rise = useReveal(40, 0.8);
  return (
    <motion.div
      className="stat"
      {...rise(i * 0.1)}
    >
      <div className="n" ref={ref as React.RefObject<HTMLDivElement>}>
        {num(val)}
      </div>
      <div className="l">{label}</div>
      <div className="s">{sub}</div>
    </motion.div>
  );
}

interface Live {
  publicRepos: number;
  pushedAt: string;
}

function useLive(): Live | null {
  const [live, setLive] = useState<Live | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    let timeout = 0;
    let idle = 0;
    const refresh = async () => {
      timeout = window.setTimeout(() => ctl.abort(), 7000);
      try {
        const [u, r] = await Promise.all([
          fetch(`https://api.github.com/users/${LOGIN}`, { signal: ctl.signal }).then((x) => (x.ok ? x.json() : Promise.reject())),
          fetch(`https://api.github.com/users/${LOGIN}/repos?sort=pushed&per_page=1`, { signal: ctl.signal }).then((x) => (x.ok ? x.json() : Promise.reject())),
        ]);
        if (ctl.signal.aborted || !Number.isInteger(u?.public_repos) || u.public_repos < 0 || !Array.isArray(r)) return;
        setLive({ publicRepos: u.public_repos, pushedAt: r[0]?.pushed_at ?? gh.generatedAt });
      } catch {
        /* offline / rate-limited: keep the baked snapshot */
      }
    };
    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(() => { void refresh(); }, { timeout: 2000 });
      else void refresh();
    }, 1600);
    return () => {
      clearTimeout(timer);
      clearTimeout(timeout);
      if (idle) window.cancelIdleCallback(idle);
      ctl.abort();
    };
  }, []);
  return live;
}

export function Stats() {
  const { t, lang, num } = useI18n();
  const live = useLive();
  const liveCount = projects.filter((p) => p.live).length;
  return (
    <>
      <Marquee items={techCloud.slice(0, 14)} />
      <section className="stats" id="stats">
        <div className="wrap">
          <div className="stats-head">
            <div>
              <div className="kicker">{t("stats.kicker")}</div>
              <h2 className="h2" style={{ marginBottom: 0 }}>
                {t("stats.title")}
              </h2>
            </div>
            <div className={`live-pill${live ? "" : " off"}`} role="status">
              <span className="dot-live" />
              <b>{live ? t("live.on") : t("live.off")}</b>
              {live ? (
                <>
                  <span>
                    {num(live.publicRepos)} {t("live.public")}
                  </span>
                  <span>
                    · {t("live.push")}: {timeAgo(live.pushedAt, lang)}
                  </span>
                </>
              ) : (
                <span>
                  {t("live.synced")}: {new Date(gh.generatedAt).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { dateStyle: "medium", timeZone: "UTC" })}
                </span>
              )}
            </div>
          </div>
          <div className="stat-grid">
            <Stat i={0} to={projects.length} label={t("stats.repos")} sub={t("stats.repos.sub")} />
            <Stat i={1} to={liveCount} label={t("stats.live")} sub={t("stats.live.sub")} />
            <Stat i={2} to={gh.totalCommits} label={t("stats.commits")} sub={t("stats.commits.sub")} />
            <Stat i={3} to={techCloud.length} label={t("stats.tech")} sub={t("stats.tech.sub")} />
          </div>
        </div>
      </section>
    </>
  );
}
