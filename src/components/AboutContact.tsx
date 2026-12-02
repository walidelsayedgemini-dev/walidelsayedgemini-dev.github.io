import { lazy, Suspense, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Mail } from "lucide-react";
import { useI18n } from "../i18n";
import { gh, EMAIL, FACEBOOK } from "../data/github";
import { Mark } from "./Mark";
import { MotionControls } from "./MotionControls";
import { withModuleFallback } from "../lib/optional-module";
import { CvDownloads } from "./CvDownloads";
import { asset, GithubIcon, FacebookIcon, scrollToId, stableCurrentYear, useSoftTilt } from "../lib/util";
import { copyText } from "../lib/clipboard";
import "./about-contact.css";

function BriefFallback() {
  const { lang } = useI18n();
  return (
    <p className="contact-brief__fallback">
      {lang === "ar"
        ? "يمكنك استخدام البريد أعلاه مباشرة. لم يتم إرسال أي شيء من هذه الصفحة."
        : "You can use the email above directly. Nothing is sent from this page."}
    </p>
  );
}

const LazyProjectBrief = lazy(() =>
  withModuleFallback<ComponentType>(
    () => import("./ProjectBrief").then(({ ProjectBrief }) => ({ default: ProjectBrief })),
    BriefFallback,
  ),
);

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
  const [briefOpen, setBriefOpen] = useState(false);
  const [briefRequested, setBriefRequested] = useState(false);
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
            <div className="mail-row contact-mail-row">
              <a className="mail-big contact-mail-primary ltr" dir="ltr" href={`mailto:${EMAIL}`} data-hot>
                <Mail aria-hidden="true" /> <span>{EMAIL}</span>
              </a>
              <button className="btn ghost contact-copy" type="button" onClick={copy}>
                {done ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} {done ? t("contact.copied") : t("contact.copy")}
              </button>
            </div>
            {copyFailed && <p role="alert">{lang === "ar" ? "تعذّر النسخ. يمكنك تحديد البريد ونسخه يدويًا أو فتح رابط البريد." : "Copy failed. Select and copy the email manually, or open the email link."}</p>}
            <div className="socials">
              <a className="social" href={gh.profile.html_url} target="_blank" rel="noreferrer">
                <GithubIcon />
                <span>
                  <small>GitHub</small>
                  <span className="ltr">@{gh.profile.login}</span>
                </span>
              </a>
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
            <details
              className="contact-brief"
              dir={lang === "ar" ? "rtl" : "ltr"}
              onToggle={(event) => {
                const open = event.currentTarget.open;
                setBriefOpen(open);
                if (open) setBriefRequested(true);
              }}
            >
              <summary className="contact-brief__summary">
                <span>
                  <span className="contact-brief__eyebrow">{lang === "ar" ? "اختياري" : "Optional"}</span>
                  <span className="contact-brief__title">{lang === "ar" ? "أرسل تفاصيل مشروعك" : "Share project details"}</span>
                </span>
                <span className="contact-brief__marker" aria-hidden="true" />
              </summary>
              {!briefRequested ? (
                <BriefFallback />
              ) : (
                <div hidden={!briefOpen}>
                  <Suspense fallback={<BriefFallback />}>
                    <LazyProjectBrief />
                  </Suspense>
                </div>
              )}
            </details>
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
