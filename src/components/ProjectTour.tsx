import { useEffect, useRef } from "react";
import { useI18n } from "../i18n";
import type { Project } from "../data/projects";
import { projectStories } from "../data/project-stories";
import { previews } from "../data/highlights";
import { asset } from "../lib/util";
import "./project-tour.css";

export function ProjectTour({ p }: { p: Project }) {
  const { lang, num } = useI18n();
  const video = useRef<HTMLVideoElement>(null);
  const story = projectStories[p.id];
  const src = previews[p.id];
  const ar = lang === "ar";
  useEffect(() => {
    const pauseHidden = () => { if (document.hidden) video.current?.pause(); };
    document.addEventListener("visibilitychange", pauseHidden);
    return () => document.removeEventListener("visibilitychange", pauseHidden);
  }, []);
  if (!story || !src) return null;
  return (
    <section className="project-tour" aria-labelledby={`tour-${p.id}`}>
      <h4 id={`tour-${p.id}`}>{ar ? "المشروع في لقطة" : "A short project walkthrough"}</h4>
      <p className="tour-caption" id={`tour-note-${p.id}`}>{ar ? `معاينة أصلية صامتة · ${num(story.clipSeconds)} ثوانٍ · التشغيل باختيارك.` : `Original silent footage · ${num(story.clipSeconds)} seconds · Play when you choose.`}</p>
      <video key={lang} ref={video} controls playsInline preload="none" poster={asset(p.cover)} width={800} height={500} aria-label={`${p.name[lang]} — ${ar ? "معاينة صامتة" : "silent preview"}`} aria-describedby={`tour-note-${p.id}`}>
        <source src={asset(src)} type="video/mp4" />
        <track kind="captions" src={asset(`tours/${p.id}-ar.vtt`)} srcLang="ar" label="العربية" default={ar} />
        <track kind="captions" src={asset(`tours/${p.id}-en.vtt`)} srcLang="en" label="English" default={!ar} />
        {ar ? "المتصفح لا يدعم تشغيل الفيديو." : "Your browser does not support video playback."}
      </video>
      <p className="tour-caption">{story.cues[0].text[lang]} {ar ? "المزايا وطريقة التنفيذ موضّحة في النص؛ هذه لقطة قصيرة وليست شرحًا كاملًا." : "Features and implementation are described in the text; this short capture is not a full feature demonstration."}</p>
      <details className="tour-script">
        <summary>{ar ? "نص تعليق جاهز للتسجيل — نحو ٣٠ ثانية" : "Narration draft to record — about 30 seconds"}</summary>
        <p className="tour-status">{ar ? "مسوّدة مقترحة لوليد، وليست تفريغًا لصوت مسجّل. إضافة صوته الحقيقي تنتظر تسجيلًا منه؛ الفيديو الحالي بلا تعليق صوتي." : "A suggested draft for Walid, not a transcript of an existing recording. His authentic voice-over awaits his recording; the current clip has no narration."}</p>
        <p>{story.narration[lang]}</p>
        <a className="lnk" href={asset(`tours/project-scripts-${lang.toUpperCase()}.md`)} download>{ar ? "حمّل نصوص التسجيل العربية" : "Download English recording scripts"}</a>
      </details>
    </section>
  );
}
