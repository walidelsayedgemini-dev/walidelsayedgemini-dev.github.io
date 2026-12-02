import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Copy, Mail, Check, Download } from "lucide-react";
import { useI18n } from "../i18n";
import { gh, EMAIL, FACEBOOK } from "../data/github";
import { extra } from "../data/extra";
import { Mark } from "./Mark";
import { MotionControls } from "./MotionControls";
import { ProjectBrief } from "./ProjectBrief";
import { CvDownloads } from "./CvDownloads";
import { asset, GithubIcon, FacebookIcon, scrollToId, stableCurrentYear, useSoftTilt } from "../lib/util";
import { copyText } from "../lib/clipboard";

export function About() {
  const { t } = useI18n();
  const tilt = useSoftTilt<HTMLDivElement>(5);
  const p = gh.profile;
  return (
    <section className="about" id="about">
      <div className="wrap about-grid">
        <div className="about-photo" ref={tilt.ref} onPointerMove={tilt.move} onPointerLeave={tilt.reset}>
          <motion.div className="pic" style={tilt.style}>
            <img src={asset("img/walid.webp")} alt={p.name} loading="lazy" width={460} height={460} />
            <div className="coords ltr">WALID SAYED · ALEXANDRIA, EGYPT</div>
          </motion.div>
          <div className="facts">
            <div className="fact">
              <span>{t("about.role")}</span>
              <span>{t("about.roleV")}</span>
            </div>
            <div className="fact">
              <span>{t("about.school")}</span>
              <span>{t("about.schoolV")}</span>
            </div>
            <div className="fact">
              <span>{t("about.since")}</span>
              <span>{t("about.sinceV")}</span>
            </div>
            <div className="fact">
              <span>{t("about.builds")}</span>
              <span>{t("about.buildsV")}</span>
            </div>
          </div>
        </div>

        <div className="about-text">
          <div className="kicker">
            {t("about.kicker")}
          </div>
          <h2 className="h2">
            {t("about.title")}
          </h2>
          <p>{t("about.p1")}</p>
          <p>{t("about.p2")}</p>
          <div className="pillars">
            {(["c1", "c2", "c3"] as const).map((k, i) => (
              <div className="pillar" key={k}>
                <div className="no">0{i + 1}</div>
                <h3>{t(`about.${k}` as "about.c1")}</h3>
                <p>{t(`about.${k}d` as "about.c1d")}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Contact({ onCopied }: { onCopied: () => void }) {
  const { t, lang } = useI18n();
  const [done, setDone] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const copy = async () => {
    const copied = await copyText(EMAIL);
    setCopyFailed(!copied);
    if (!copied) return;
    setDone(true);
    onCopied();
    setTimeout(() => setDone(false), 2000);
  };
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div className="contact-grid">
          <div className="contact-direct">
            <div className="kicker">
              {t("contact.kicker")}
            </div>
            <h2 className="big">
              {lang === "en" ? (
                <>
                  Have a role in mind? <span className="serif">Let's talk.</span>
                </>
              ) : (
                <>
                  عندك فرصة مناسبة؟ <span className="serif">لنتحدث.</span>
                </>
              )}
            </h2>
            <p className="lead">
              {t("contact.sub")}
            </p>
            <div className="mail-row">
              <a className="mail-big ltr" dir="ltr" href={`mailto:${EMAIL}`} data-hot>
                {EMAIL}
              </a>
              <button className="btn ghost" onClick={copy}>
                {done ? <Check /> : <Copy />} {done ? t("contact.copied") : t("contact.copy")}
              </button>
              <a className="btn primary" href={`mailto:${EMAIL}`}>
                <Mail /> {t("contact.mail")} <ArrowUpRight className="arr" />
              </a>
            </div>
            {copyFailed && <p role="alert">{lang === "ar" ? "تعذّر النسخ. يمكنك تحديد البريد ونسخه يدويًا أو الضغط على كتابة بريد." : "Copy failed. Select and copy the email manually, or use Write an email."}</p>}
            <div className="socials">
              <a className="social" href={gh.profile.html_url} target="_blank" rel="noreferrer">
                <GithubIcon />
                <span>
                  <small>GitHub</small>
                  <span className="ltr">@{gh.profile.login}</span>
                </span>
              </a>
              {extra.cvUrl[lang] && (
                <a className="social" href={asset(extra.cvUrl[lang])} target="_blank" rel="noreferrer" download>
                  <Download />
                  <span>
                    <small>CV</small>
                    {t("contact.cv")}
                  </span>
                </a>
              )}
              {FACEBOOK && (
                <a className="social" href={FACEBOOK} target="_blank" rel="noreferrer">
                  <FacebookIcon />
                  <span>
                    <small>Facebook</small>
                    {lang === "ar" ? "الصفحة الشخصية" : "Profile"}
                  </span>
                </a>
              )}
            </div>
          </div>
          <div className="contact-resources">
            <CvDownloads />
            <ProjectBrief />
          </div>
        </div>
        <div className="footer-preferences">
          <p>{lang === "ar" ? "نفس التفاصيل. الحركة على راحتك." : "All the detail. Motion at your pace."}</p>
          <MotionControls />
        </div>
        <footer className="footer">
          <span className="foot-id">
            <Mark size={24} id="foot" />
            <bdi className="ltr">© {stableCurrentYear()} Walid Sayed</bdi> · {t("foot.built")}
          </span>
          <button onClick={() => scrollToId("top")}>{t("foot.top")}</button>
        </footer>
      </div>
    </section>
  );
}
