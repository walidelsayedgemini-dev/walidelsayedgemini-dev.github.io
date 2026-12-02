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
  decisions: { en: "Design decisions", ar: "قرارات التصميم" },
  rationale: { en: "Rationale", ar: "السبب" },
  outcome: { en: "Delivered outcome", ar: "ما تم تسليمه" },
  evidence: { en: "Evidence from the project", ar: "دلائل من المشروع" },
} satisfies Record<string, Bi>;

export function CaseStudy({ p }: { p: Project }) {
  const { pick, lang } = useI18n();
  const study = caseStudies[p.id];
  if (!study) return null;

  return (
    <section className="case-study" dir={lang === "ar" ? "rtl" : "ltr"}>
      <h4 className="case-study-title">{pick(copy.title)}</h4>

      <figure className="case-study-decision-figure">
        <img
          src={asset(study.decisionFigure.src)}
          alt={pick(study.decisionFigure.alt)}
          loading="lazy"
          decoding="async"
          width={1100}
          height={656}
        />
        <figcaption>
          <strong>{pick(study.decisionFigure.caption)}</strong>
          {p.shotM && <a className="case-shot-link" href={asset(p.shotM)} target="_blank" rel="noreferrer">{lang === "ar" ? "افتح لقطة الموبايل" : "View the mobile screenshot"}</a>}
        </figcaption>
      </figure>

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

        <section className="case-study-block case-study-decisions">
          <h4>{pick(copy.decisions)}</h4>
          <ol className="case-study-decision-list">
            {study.decisions.map((item, index) => (
              <li key={index}>
                <strong>{pick(item.title)}</strong>
                <span><b>{pick(copy.rationale)}:</b> {pick(item.rationale)}</span>
              </li>
            ))}
          </ol>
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
