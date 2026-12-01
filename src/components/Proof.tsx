import { motion } from "framer-motion";
import { ArrowUpRight, Code2, Layers, Play } from "lucide-react";
import { useI18n } from "../i18n";
import { gh } from "../data/github";
import { featured, projects, projectData } from "../data/projects";
import { caseStudies } from "../data/case-studies";
import { useReveal } from "../lib/util";
import "./proof.css";

export function Proof() {
  const { lang, pick } = useI18n();
  const ar = lang === "ar";
  const rise = useReveal(24, 0.65);
  const publicProjects = projects.filter((project) => !projectData(project).private);
  const platforms = featured.filter((project) => project.id === "firdaws" || project.id === "lastthread");
  const storyPath = (id: string) => `${ar ? "/ar" : ""}/projects/${id}/`;

  return (
    <section id="proof" className="proof" aria-labelledby="proof-title">
      <div className="wrap">
        <div className="kicker">{ar ? "الدليل في الشغل" : "Evidence of work"}</div>
        <h2 className="h2" id="proof-title">{ar ? "مش بس كلام. جرّب بنفسك." : "Less promise. More proof."}</h2>
        <p className="lead">{ar ? "تجارب منشورة، كود عام حيث يتاح، وتفاصيل تنفيذ تقدر ترجع لها." : "Live products, public code where available, and implementation details you can inspect."}</p>
        <div className="proof-deliveries" aria-label={ar ? "نتائج تسليم موثّقة من المشاريع" : "Documented project deliverables"}>
          {featured.map((project) => (
            <article key={project.id}>
              <h3>{pick(project.name)}</h3>
              <p>{pick(caseStudies[project.id].outcome)}</p>
              <a href={storyPath(project.id)}>{ar ? "التنفيذ والأدلة" : "Implementation & evidence"} <ArrowUpRight size={14} aria-hidden="true" /></a>
            </article>
          ))}
        </div>
        <div className="proof-grid">
          <motion.article className="proof-item" {...rise()}>
            <Play className="proof-icon" size={22} aria-hidden="true" />
            <h3>{ar ? "جرّب المنتج" : "Try the product"}</h3>
            <p>{ar ? "افتح النسخ المنشورة للمشاريع الأساسية وشوف التجربة بنفسك." : "Open the public versions of the selected projects and explore the experience."}</p>
            <ul>
              {featured.filter((project) => project.live).map((project) => (
                <li key={project.id}><a href={project.live} target="_blank" rel="noreferrer">{pick(project.name)}<span className="proof-link-label">{ar ? "تجربة مباشرة" : "Live demo"} <ArrowUpRight size={14} aria-hidden="true" /></span></a></li>
              ))}
            </ul>
          </motion.article>
          <motion.article className="proof-item" {...rise(0.06)}>
            <Code2 className="proof-icon" size={22} aria-hidden="true" />
            <h3>{ar ? "راجع الكود المتاح" : "Inspect the open code"}</h3>
            <p>{ar ? "روابط للمستودعات العامة فقط. المشاريع الخاصة تفضل خاصة، ويمكن مناقشة تنفيذها عند التواصل." : "Only public repositories are linked. Private projects stay private; their implementation can be discussed directly."}</p>
            <ul>
              {publicProjects.map((project) => (
                <li key={project.id}><a href={projectData(project).url} target="_blank" rel="noreferrer">{pick(project.name)}<span className="proof-link-label">GitHub <ArrowUpRight size={14} aria-hidden="true" /></span></a></li>
              ))}
            </ul>
          </motion.article>
          <motion.article className="proof-item" {...rise(0.12)}>
            <Layers className="proof-icon" size={22} aria-hidden="true" />
            <h3>{ar ? "شوف قرارات التنفيذ" : "Follow the engineering"}</h3>
            <p>{ar ? "من Flutter وخدمات Kotlin إلى لعبة متصفح وتغليف أندرويد: كل اختيار له سياق واضح في دراسة الحالة." : "From Flutter and native Kotlin services to browser gameplay and Android packaging: see the context behind each choice."}</p>
            <ul>
              {platforms.map((project) => (
                <li key={project.id}><a href={storyPath(project.id)}><span>{pick(project.name)}<small>{project.platform && pick(project.platform)}</small></span><ArrowUpRight size={15} aria-hidden="true" /></a></li>
              ))}
            </ul>
          </motion.article>
        </div>
        <p className="proof-source">{ar ? "بيانات المستودعات من النسخة المحفوظة بتاريخ " : "Repository facts from the saved snapshot dated "}<time dateTime={gh.generatedAt}>{new Date(gh.generatedAt).toLocaleDateString(ar ? "ar-EG" : "en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })}</time>. {ar ? "الروابط تتيح لك فحص المصدر والتجربة؛ ليست شهادات عملاء أو قياسات أثر تجاري." : "Links let you inspect the source and experience; they are not customer endorsements or business-impact measurements."}</p>
      </div>
    </section>
  );
}
