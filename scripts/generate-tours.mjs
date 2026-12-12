import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSourceServer } from "./source-server.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { server, close } = await createSourceServer({ configFile: false, root, appType: "custom", logLevel: "error", server: { middlewareMode: true, watch: null } });
const stamp = (seconds) => new Date(seconds * 1000).toISOString().slice(11, 23);
try {
  const { projectStories } = await server.ssrLoadModule("/src/data/project-stories.ts");
  const { projects } = await server.ssrLoadModule("/src/data/projects.ts");
  const target = path.join(root, "public/tours");
  const drafts = path.join(root, "docs/recording");
  await Promise.all([target, drafts].map((dir) => mkdir(dir, { recursive: true })));
  for (const lang of ["ar", "en"]) {
    const ar = lang === "ar";
    const sections = [];
    for (const [id, story] of Object.entries(projectStories)) {
      const project = projects.find((p) => p.id === id);
      if (!project) throw new Error(`Unknown tour project: ${id}`);
      const cues = story.cues.map((cue, i) => {
        if (cue.end <= cue.start || cue.end > story.clipSeconds) throw new Error(`Invalid cue for ${id}`);
        return `${i + 1}\n${stamp(cue.start)} --> ${stamp(cue.end)}\n${cue.text[lang]}\n`;
      });
      await writeFile(path.join(target, `${id}-${lang}.vtt`), `WEBVTT\n\n${cues.join("\n")}`);
      sections.push(`## ${project.name[lang]}\n\n${story.narration[lang]}\n`);
    }
    const intro = ar
      ? "# نصوص جولات المشاريع — جاهزة لتسجيل وليد\n\nهذه مسوّدات مقترحة، وليست نصوصًا مفرّغة من تسجيل حقيقي أو دليلًا على صوت مسجّل. لم نولّد صوت وليد ولم ننسب له صوتًا اصطناعيًا. مدة كل نص تقريبية: نحو 30 ثانية حسب سرعة القراءة. العروض الحالية الأصلية صامتة ومدتها 7–8 ثوانٍ؛ تسجيل الشرح الكامل يحتاج لقطة أطول أو مونتاجًا جديدًا، ولا يُعد النص متزامنًا تلقائيًا مع تلك اللقطة القصيرة.\n\nسجّل كل نص في ملف منفصل داخل مكان هادئ، وبدون موسيقى أو مؤثرات، ثم راجعه قبل النشر. يمكنك تعديل الصياغة لتطابق طريقة كلامك. جميع المزايا مأخوذة من بيانات دراسات الحالة الحالية؛ لا تتضمن أرقام مستخدمين أو أثرًا تجاريًا أو شهادات.\n"
      : "# Project walkthrough scripts — ready for Walid to record\n\nThese are suggested drafts, not transcripts of an authentic recording or evidence that narration exists. Walid's voice has not been generated or impersonated. Each script takes about 30 seconds depending on reading pace. The existing original silent clips last 7–8 seconds; a full narrated walkthrough needs longer footage or a new edit. These drafts are not synchronized to the short clips.\n\nRecord each draft separately in a quiet room without music or effects, then review before publication. Adapt the wording to your natural voice. Features come from the existing case-study records, without user counts, commercial impact claims or endorsements.\n";
    await writeFile(path.join(drafts, `project-scripts-${lang.toUpperCase()}.md`), `${intro}\n${sections.join("\n")}`);
  }
  console.log("Generated 6 public WebVTT captions and 2 source-only recording packs.");
} finally { await close(); }
