import type { Bi } from "../i18n";

export interface ProjectStory {
  clipSeconds: number;
  narration: Bi;
  cues: { start: number; end: number; text: Bi }[];
}

/** Drafts for Walid to record, not transcripts or claimed recordings of his voice. */
export const projectStories: Record<string, ProjectStory> = {
  linkme: {
    clipSeconds: 7,
    narration: {
      ar: "أنا وليد، وده Link Me: منصة لتعلّم الإنجليزي للمصريين. اشتغلت فيها على المنتج والواجهة وواجهات API وقاعدة البيانات، باستخدام React وTypeScript وtRPC وDrizzle. المنصة بتجمع مسارات تعليمية مع معمل لممارسة النطق ونقاط خبرة وشعلة التزام يومية. تقدر تجرّب النسخة الحية وتشوف تفاصيل التنفيذ في دراسة الحالة.",
      en: "I'm Walid, and this is Link Me, an English-learning platform for Egyptians. I worked across the product, interface, APIs and database using React, TypeScript, tRPC and Drizzle. It brings guided tracks together with pronunciation practice, XP and daily streaks. You can try the live version and explore the engineering decisions in the case study.",
    },
    cues: [
      { start: 0, end: 2.4, text: { ar: "Link Me — معاينة صامتة لواجهة منصة تعلّم الإنجليزية.", en: "Link Me — a silent preview of the English-learning interface." } },
      { start: 2.4, end: 4.8, text: { ar: "عرض مسجّل من المنتج؛ التفاصيل مكتوبة أسفل الفيديو.", en: "Recorded product footage; project details are written below." } },
      { start: 4.8, end: 7, text: { ar: "افتح التجربة الحية لاستكشاف المسارات وممارسة النطق.", en: "Open the live demo to explore tracks and pronunciation practice." } },
    ],
  },
  firdaws: {
    clipSeconds: 7,
    narration: {
      ar: "أنا وليد، وده تطبيق الفردوس: رفيق عربي للصلاة والأذكار. بنيته باستخدام Flutter وDart، وربطت تنبيهات الأذان بخدمات Kotlin أصلية على أندرويد. اهتميت باتجاه الواجهة العربي والألوان النهارية والليلية، مع مواقيت الصلاة والقبلة والتقويم الهجري. فيه كمان نسخة ويب تقدر تجرّبها، ودراسة حالة توضّح اختيارات التنفيذ.",
      en: "I'm Walid, and this is Firdaws, an Arabic prayer companion. I built it with Flutter and Dart, using native Kotlin services for Android adhan alarms. The interface supports Arabic RTL and separate day and night palettes, with prayer times, Qibla and a Hijri calendar. A web version is available to try, with a case study explaining the implementation.",
    },
    cues: [
      { start: 0, end: 2.4, text: { ar: "الفردوس — معاينة صامتة لواجهة رفيق الصلاة العربي.", en: "Firdaws — a silent preview of the Arabic prayer companion." } },
      { start: 2.4, end: 4.8, text: { ar: "هذه اللقطة من نسخة الويب، وليست اختبارًا لتنبيهات أندرويد.", en: "This is web footage, not a test of Android alarms." } },
      { start: 4.8, end: 7, text: { ar: "راجع دراسة الحالة لتفاصيل Flutter وخدمات Kotlin.", en: "Read the case study for Flutter and Kotlin implementation details." } },
    ],
  },
  lastthread: {
    clipSeconds: 8,
    narration: {
      ar: "أنا وليد، ودي الخيط الأخير: لعبة تحقيق بالعربي في أبيس والإسكندرية. اشتغلت على القصة والمحرّك والصوت والاختبارات. اللعبة بتستخدم TypeScript، وحوارها بالمصري، وفيها خريطة تفاعلية. القصة والحفظ والتلميحات بيشتغلوا من غير خادم، والصوت بيتولّد بالكود. تقدر تلعبها من المتصفح، وفيه تغليف لأندرويد باستخدام Capacitor.",
      en: "I'm Walid, and this is The Last Thread, an Arabic detective game set in Abis and Alexandria. My work covered the story, engine, sound and tests. It uses TypeScript, Egyptian dialogue and an interactive map. Story, saves and hints run without a server, and the soundscape is generated in code. It is playable in the browser and packaged for Android with Capacitor.",
    },
    cues: [
      { start: 0, end: 2.7, text: { ar: "الخيط الأخير — معاينة صامتة للعبة التحقيق العربية.", en: "The Last Thread — a silent preview of the Arabic detective game." } },
      { start: 2.7, end: 5.4, text: { ar: "لقطة مسجّلة من تجربة المتصفح؛ لا تحتوي تعليقًا صوتيًا.", en: "Recorded browser footage with no voice-over." } },
      { start: 5.4, end: 8, text: { ar: "افتح اللعبة لاستكشاف الحوار والخريطة والأدلة.", en: "Open the game to explore dialogue, the map and clues." } },
    ],
  },
};
