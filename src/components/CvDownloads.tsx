import { Download } from "lucide-react";
import { cvTracks } from "../data/cv";
import { useI18n } from "../i18n";
import { asset } from "../lib/util";
import "./cv-downloads.css";

export function CvDownloads() {
  const { lang } = useI18n();
  const isArabic = lang === "ar";

  return (
    <section className="cv-downloads" aria-labelledby="cv-downloads-title" dir={isArabic ? "rtl" : "ltr"}>
      <div className="cv-downloads-head">
        <div>
          <h3 id="cv-downloads-title">{isArabic ? "سير ذاتية حسب التخصص" : "Role-focused CVs"}</h3>
          <p>
            {isArabic
              ? "اختر المسار واللغة لتنزيل ملف PDF مباشرة."
              : "Choose a role and language to download the PDF directly."}
          </p>
        </div>
        <Download aria-hidden="true" />
      </div>
      <div className="cv-track-grid">
        {cvTracks.map((track) => (
          <article className="cv-track" key={track.id}>
            <h4>{track.label[lang]}</h4>
            <div className="cv-track-links">
              <a
                className="cv-download-link primary"
                href={asset(track.files.en)}
                download
                lang="en"
                dir="ltr"
                aria-label={
                  isArabic
                    ? `تنزيل السيرة الذاتية ${track.label.ar} باللغة الإنجليزية PDF`
                    : `Download the ${track.label.en} CV in English as PDF`
                }
              >
                <Download aria-hidden="true" /> {isArabic ? "English PDF" : "English PDF"}
              </a>
              <a
                className="cv-download-link"
                href={asset(track.files.ar)}
                download
                lang="ar"
                dir="rtl"
                aria-label={
                  isArabic
                    ? `تنزيل السيرة الذاتية ${track.label.ar} باللغة العربية PDF`
                    : `Download the ${track.label.en} CV in Arabic as PDF`
                }
              >
                <Download aria-hidden="true" /> {isArabic ? "PDF بالعربية" : "Arabic PDF"}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
