import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { cvTracks, type CvLanguage, type CvRole } from "../data/cv";
import { useI18n, type Lang } from "../i18n";
import { asset } from "../lib/util";
import "./cv-downloads.css";

const ROLE_ORDER: CvRole[] = ["frontend", "fullstack", "mobile"];
const DEFAULT_ROLE: CvRole = "fullstack";

const orderedTracks = ROLE_ORDER
  .map((id) => cvTracks.find((track) => track.id === id))
  .filter((track): track is (typeof cvTracks)[number] => Boolean(track));

const uiCopy = {
  en: {
    title: "Role-focused CVs",
    intro: "Choose a discipline and PDF language, then download one CV.",
    disciplineLegend: "Discipline",
    languageLabel: "PDF language",
    english: "English",
    arabic: "Arabic",
    fallbackSummary: "Download all six PDFs without JavaScript",
    fallbackHint: "Choose a discipline and PDF language:",
    download: (discipline: string, language: string) => `Download ${discipline} CV — ${language} PDF`,
    fallbackDownload: (discipline: string, language: string) => `${discipline} — ${language} PDF`,
  },
  ar: {
    title: "سير ذاتية حسب التخصص",
    intro: "اختر التخصص ولغة ملف PDF، ثم نزّل سيرة ذاتية واحدة.",
    disciplineLegend: "التخصص",
    languageLabel: "لغة ملف PDF",
    english: "الإنجليزية",
    arabic: "العربية",
    fallbackSummary: "تنزيل ملفات PDF الستة بدون JavaScript",
    fallbackHint: "اختر التخصص ولغة ملف PDF:",
    download: (discipline: string, language: string) => `تنزيل سيرة ${discipline} — PDF ${language}`,
    fallbackDownload: (discipline: string, language: string) => `${discipline} — PDF ${language}`,
  },
} as const;

/** Stable selector contract: every role/language pair maps to one existing public PDF. */
export function getCvDownloadHref(role: CvRole, language: CvLanguage): string {
  const track = cvTracks.find((candidate) => candidate.id === role);
  if (!track) throw new Error(`Unknown CV role: ${role}`);
  return asset(track.files[language]);
}

function languageName(uiLanguage: Lang, pdfLanguage: CvLanguage): string {
  return uiCopy[uiLanguage][pdfLanguage === "ar" ? "arabic" : "english"];
}

function downloadLabel(uiLanguage: Lang, role: CvRole, pdfLanguage: CvLanguage): string {
  const track = cvTracks.find((candidate) => candidate.id === role);
  if (!track) throw new Error(`Unknown CV role: ${role}`);
  return uiCopy[uiLanguage].download(track.label[uiLanguage], languageName(uiLanguage, pdfLanguage));
}

function fallbackLabel(uiLanguage: Lang, role: CvRole, pdfLanguage: CvLanguage): string {
  const track = cvTracks.find((candidate) => candidate.id === role);
  if (!track) throw new Error(`Unknown CV role: ${role}`);
  return uiCopy[uiLanguage].fallbackDownload(track.label[uiLanguage], languageName(uiLanguage, pdfLanguage));
}

export function CvDownloads() {
  const { lang } = useI18n();
  const copy = uiCopy[lang];
  const [selectedRole, setSelectedRole] = useState<CvRole>(DEFAULT_ROLE);
  const [pdfLanguage, setPdfLanguage] = useState<CvLanguage>(lang);
  const [enhanced, setEnhanced] = useState(false);
  const pdfLanguageChosen = useRef(false);

  // Keep the server/default selection deterministic, then reveal interactive controls only after hydration.
  useEffect(() => setEnhanced(true), []);
  useEffect(() => {
    // A site-language switch updates the PDF language until the visitor has explicitly chosen one.
    if (!pdfLanguageChosen.current) setPdfLanguage(lang);
  }, [lang]);

  const selectedTrack = cvTracks.find((track) => track.id === selectedRole) ?? cvTracks[0];
  if (!selectedTrack) return null;

  const selectedHref = getCvDownloadHref(selectedRole, pdfLanguage);
  const selectedLabel = downloadLabel(lang, selectedRole, pdfLanguage);
  const selectedLanguageName = languageName(lang, pdfLanguage);

  return (
    <section id="cv-downloads" tabIndex={-1} className="cv-downloads" aria-labelledby="cv-downloads-title" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="cv-downloads-head">
        <div>
          <h3 id="cv-downloads-title">{copy.title}</h3>
          <p>{copy.intro}</p>
        </div>
        <Download aria-hidden="true" />
      </div>

      <div
        className="cv-downloads__interactive"
        data-cv-selector
        data-cv-selected-role={selectedRole}
        data-cv-selected-language={pdfLanguage}
        hidden={!enhanced}
      >
        <fieldset className="cv-downloads__fieldset">
          <legend>{copy.disciplineLegend}</legend>
          <div className="cv-downloads__roles">
            {orderedTracks.map((track) => {
              const inputId = `cv-downloads-role-${track.id}`;
              return (
                <label className="cv-downloads__role" htmlFor={inputId} key={track.id}>
                  <input
                    id={inputId}
                    type="radio"
                    name="cv-downloads-role"
                    value={track.id}
                    checked={selectedRole === track.id}
                    onChange={() => setSelectedRole(track.id)}
                  />
                  <span>{track.label[lang]}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="cv-downloads__choice">
          <label className="cv-downloads__label" htmlFor="cv-downloads-language">{copy.languageLabel}</label>
          <select
            className="cv-downloads__select"
            id="cv-downloads-language"
            value={pdfLanguage}
            onChange={(event) => {
              pdfLanguageChosen.current = true;
              setPdfLanguage(event.currentTarget.value as CvLanguage);
            }}
          >
            <option value="en" lang="en">{copy.english}</option>
            <option value="ar" lang="ar">{copy.arabic}</option>
          </select>
        </div>

        <a
          className="cv-download-link primary cv-downloads__cta"
          data-cv-download
          data-cv-pdf-language={pdfLanguage}
          href={selectedHref}
          download
          lang={lang}
          dir={lang === "ar" ? "rtl" : "ltr"}
          aria-label={selectedLabel}
        >
          <Download aria-hidden="true" />
          <span>{selectedLabel}</span>
        </a>
        <span className="cv-downloads__selection" aria-live="polite">
          {lang === "ar" ? `${selectedTrack.label.ar} · ${selectedLanguageName} · PDF` : `${selectedTrack.label.en} · ${selectedLanguageName} · PDF`}
        </span>
      </div>

      <details className="cv-downloads__fallback" data-cv-fallback hidden={enhanced}>
        <summary>{copy.fallbackSummary}</summary>
        <p>{copy.fallbackHint}</p>
        <div className="cv-downloads__fallback-grid">
          {orderedTracks.map((track) => (
            <div className="cv-downloads__fallback-track" key={track.id}>
              <h4>{track.label[lang]}</h4>
              <div className="cv-downloads__fallback-links">
                {(["en", "ar"] as const).map((language) => (
                  <a
                    className="cv-download-link"
                    data-cv-fallback-link
                    data-cv-pdf-language={language}
                    href={getCvDownloadHref(track.id, language)}
                    download
                    key={language}
                    lang={lang}
                    dir={lang === "ar" ? "rtl" : "ltr"}
                    aria-label={fallbackLabel(lang, track.id, language)}
                  >
                    <Download aria-hidden="true" />
                    <span>{fallbackLabel(lang, track.id, language)}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
