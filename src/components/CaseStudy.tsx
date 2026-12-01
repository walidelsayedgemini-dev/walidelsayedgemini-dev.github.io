import { useI18n, type Bi } from "../i18n";
import type { Project } from "../data/projects";
import { caseStudies } from "../data/case-studies";
import { asset } from "../lib/util";
import "./case-study.css";
import { ProjectTour } from "./ProjectTour";

const copy = {
  title: { en: "Case study", ar: "دراسة الحالة" },
  challenge: { en: "Design goal", ar: "هدف التصميم" },
  role: { en: "My role", ar: "دوري" },
  approach: { en: "Implementation", ar: "التنفيذ" },
  outcome: { en: "Delivered outcome", ar: "ما تم تسليمه" },
  evidence: { en: "Evidence from the project", ar: "دلائل من المشروع" },
  desktop: { en: "Desktop capture", ar: "لقطة شاشة لسطح المكتب" },
  mobile: { en: "Mobile capture", ar: "لقطة شاشة للموبايل" },
} satisfies Record<string, Bi>;

export function CaseStudy({ p }: { p: Project }) {
  const { pick, lang } = useI18n();
  const study = caseStudies[p.id];
  if (!study) return null;

  return (
    <section className="case-study" dir={lang === "ar" ? "rtl" : "ltr"}>
      <h4 className="case-study-title">{pick(copy.title)}</h4>

      {(p.shot || p.shotM) && (
        <div className="case-study-media">
          {p.shot && (
            <figure className="case-study-figure case-study-figure--desktop">
              <img
                src={asset(p.shot)}
                alt={`${pick(p.name)} — ${pick(copy.desktop)}`}
                loading="lazy"
                decoding="async"
                width={1280}
                height={800}
              />
              <figcaption>{pick(copy.desktop)}</figcaption>
            </figure>
          )}
          {p.shotM && (
            <figure className="case-study-figure case-study-figure--mobile">
              <img
                src={asset(p.shotM)}
                alt={`${pick(p.name)} — ${pick(copy.mobile)}`}
                loading="lazy"
                decoding="async"
                width={540}
                height={960}
              />
              <figcaption>{pick(copy.mobile)}</figcaption>
            </figure>
          )}
        </div>
      )}

      <ProjectTour p={p} />

      <div className="case-study-copy">
        <section className="case-study-block">
          <h4>{pick(copy.challenge)}</h4>
          <p>{pick(study.challenge)}</p>
        </section>

        {p.role && (
          <section className="case-study-block">
            <h4>{pick(copy.role)}</h4>
            <p>{pick(p.role)}</p>
          </section>
        )}

        <section className="case-study-block">
          <h4>{pick(copy.approach)}</h4>
          <ul className="case-study-list">
            {study.approach.map((item, index) => <li key={index}>{pick(item)}</li>)}
          </ul>
        </section>

        <section className="case-study-block">
          <h4>{pick(copy.outcome)}</h4>
          <p>{pick(study.outcome)}</p>
        </section>

        <section className="case-study-block">
          <h4>{pick(copy.evidence)}</h4>
          <ul className="case-study-evidence">
            {study.evidence.map((item, index) => (
              <li key={index}>
                <strong>{pick(item.label)}</strong>
                <span>{pick(item.detail)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
