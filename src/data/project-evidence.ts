import type { Bi } from "../i18n";

// The home page and static studies share these facts, not the whole case-study payload.
export const implementationEvidence = {
  linkme: {
    en: "Built the platform with React 19 and TypeScript, using tRPC, Drizzle and Express across its application stack.",
    ar: "بُنيت المنصة باستخدام React 19 وTypeScript، مع tRPC وDrizzle وExpress ضمن بنية التطبيق.",
  },
  firdaws: {
    en: "Adhan alarms run through native Kotlin services on Android.",
    ar: "تعمل تنبيهات الأذان عبر خدمات Kotlin أصلية على أندرويد.",
  },
  lastthread: {
    en: "Story, saves and hints work without a server; Capacitor packages the game as an Android APK.",
    ar: "تعمل القصة والحفظ والتلميحات دون خادم؛ ويغلّف Capacitor اللعبة كنسخة APK لأندرويد.",
  },
} satisfies Record<string, Bi>;

export function caseStudyPath(id: string, lang: "en" | "ar" = "en") {
  return lang === "ar" ? `/ar/projects/${id}/` : `/projects/${id}/`;
}
