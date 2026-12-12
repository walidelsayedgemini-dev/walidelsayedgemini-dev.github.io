import type { CaseStudyData } from "../data/case-studies";

interface ReadingProps { lang: "en" | "ar"; reading: CaseStudyData["reading"] }

/** The independent HTML story and the on-demand dialog render identical editorial copy. */
export function CaseOverview({ lang, reading, live }: ReadingProps & { live: string }) {
  const ar = lang === "ar";
  return <div className="study-overview" aria-label={ar ? "خلاصة المشروع" : "Project in brief"}>
    <p className="reading-label">{ar ? "خلاصة المشروع" : "Project in brief"}</p>
    <dl>
      <div><dt>{ar ? "بنيت إيه؟" : "What I built"}</dt><dd>{reading.built[lang]}</dd></div>
      <div><dt>{ar ? "ليه الاختيار ده؟" : "Why this approach"}</dt><dd>{reading.why[lang]}</dd></div>
      <div><dt>{ar ? "جرّب بنفسك" : "Try it yourself"}</dt><dd><a className="study-action" href={live} target="_blank" rel="noreferrer">{reading.tryLabel[lang]} <span aria-hidden="true">↗</span></a></dd></div>
    </dl>
  </div>;
}

export function StudyNextSteps({ lang, reading, id, context, returnHref }: ReadingProps & { id: string; context?: URLSearchParams; returnHref: string }) {
  const ar = lang === "ar";
  const params = new URLSearchParams(context);
  params.set("brief", id);
  const contactHref = `${ar ? "/ar/" : "/"}?${params}#project-brief`;
  return <nav className="study-next" id="next-steps" aria-label={ar ? "بعد الدراسة" : "After the case study"}>
    <p className="reading-label">{ar ? "الخطوة الجاية" : "Next step"}</p>
    <div className="study-next-actions">
      <a className="study-action" href={contactHref} data-study-contact={id}>{reading.contactLabel[lang]} <span aria-hidden="true">{ar ? "←" : "→"}</span></a>
      <a className="study-back" href={returnHref} data-gallery-return="">{ar ? "ارجع لنفس الكارت" : "Back to this project card"}</a>
    </div>
  </nav>;
}
