import { ArrowUpRight } from "lucide-react";
import { useI18n, type Bi } from "../i18n";
import { implementationEvidence, caseStudyPath } from "../data/project-evidence";
import "./proof.css";

type ProofRow = {
  number: string;
  skill: Bi;
  implementation: Bi;
  project: string;
  anchor: "approach-title" | "decisions-title" | "evidence-title";
  linkLabel: Bi;
};

/** Each row points to an implementation detail already published in its static study. */
const proofRows: ProofRow[] = [
  {
    number: "01",
    skill: { en: "Full-stack product delivery", ar: "تسليم منتج Full-stack" },
    implementation: implementationEvidence.linkme,
    project: "linkme",
    anchor: "approach-title",
    linkLabel: { en: "Read Link Me implementation", ar: "اقرأ تنفيذ Link Me" },
  },
  {
    number: "02",
    skill: { en: "Native Android integration", ar: "تكامل أندرويد الأصلي" },
    implementation: implementationEvidence.firdaws,
    project: "firdaws",
    anchor: "decisions-title",
    linkLabel: { en: "Read Firdaws Kotlin adhan decision", ar: "اقرأ قرار Kotlin وتنبيهات أذان الفردوس" },
  },
  {
    number: "03",
    skill: { en: "Offline-first game delivery", ar: "تسليم لعبة تعمل دون خادم" },
    implementation: implementationEvidence.lastthread,
    project: "lastthread",
    anchor: "evidence-title",
    linkLabel: { en: "Read The Last Thread evidence", ar: "اقرأ دلائل الخيط الأخير" },
  },
];

export function Proof() {
  const { lang, pick } = useI18n();
  const ar = lang === "ar";

  return (
    <section id="proof" className="proof" aria-labelledby="proof-title">
      <div className="wrap">
        <div className="kicker">{ar ? "الدليل في الشغل" : "Evidence of work"}</div>
        <h2 className="h2" id="proof-title">{ar ? "مهارة، تنفيذ، ودليل تقدر تراجعه." : "Skill, implementation, evidence."}</h2>
        <p className="lead">
          {ar
            ? "ثلاثة أمثلة محددة من مشاريع منشورة، وكل رابط يفتح الجزء المطابق في دراسة الحالة الأصلية."
            : "Three specific examples from shipped projects, each linked to the matching section of its native case study."}
        </p>

        <div className="proof-table" role="list" aria-label={ar ? "قائمة أدلة تنفيذ موثّقة" : "Verified implementation evidence"}>
          <div className="proof-table-head" aria-hidden="true">
            <span>{ar ? "المهارة" : "Skill"}</span>
            <span>{ar ? "تنفيذ يمكن التحقق منه" : "Verifiable implementation"}</span>
            <span>{ar ? "الدليل" : "Evidence"}</span>
          </div>
          {proofRows.map((row) => (
            <article className="proof-row" role="listitem" key={row.project}>
              <div className="proof-skill">
                <span className="proof-number" aria-hidden="true">{row.number}</span>
                <h3>{pick(row.skill)}</h3>
              </div>
              <p>{pick(row.implementation)}</p>
              <a
                className="proof-evidence-link"
                href={`${caseStudyPath(row.project, lang)}#${row.anchor}`}
                aria-label={pick(row.linkLabel)}
              >
                <span>{pick(row.linkLabel)}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
