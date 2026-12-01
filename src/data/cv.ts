import type { Bi } from "../i18n";

export type CvRole = "fullstack" | "mobile" | "frontend";
export type CvLanguage = "en" | "ar";

/** Stable public PDF URLs shared by the CV generator and the contact download UI. */
export const cvTracks: {
  id: CvRole;
  label: Bi;
  files: Record<CvLanguage, string>;
}[] = [
  {
    id: "fullstack",
    label: { en: "Full-stack", ar: "Full-stack" },
    files: {
      en: "cv/Walid-Sayed-CV-EN.pdf",
      ar: "cv/Walid-Sayed-CV-AR.pdf",
    },
  },
  {
    id: "mobile",
    label: { en: "Mobile", ar: "الموبايل" },
    files: {
      en: "cv/Walid-Sayed-CV-Mobile-EN.pdf",
      ar: "cv/Walid-Sayed-CV-Mobile-AR.pdf",
    },
  },
  {
    id: "frontend",
    label: { en: "Front-end", ar: "الواجهة الأمامية" },
    files: {
      en: "cv/Walid-Sayed-CV-Frontend-EN.pdf",
      ar: "cv/Walid-Sayed-CV-Frontend-AR.pdf",
    },
  },
];

/** Role-specific content, based only on the portfolio's recorded projects and skills. */
export const cvProfiles: Record<
  CvRole,
  {
    title: Bi;
    summary: Bi;
    skillGroupTitles: string[];
    projectIds: string[];
  }
> = {
  fullstack: {
    title: { en: "Full-stack Developer", ar: "مطوّر Full-stack" },
    summary: {
      en: "Full-stack developer building web and mobile products from interface through APIs, data, testing and deployment. Work includes React and TypeScript applications with Node.js, tRPC and Drizzle, alongside Flutter and Kotlin projects. Focused on bilingual interfaces, offline-ready experiences, clear code and verifiable delivery.",
      ar: "مطوّر Full-stack أبني منتجات الويب والموبايل من الواجهة إلى واجهات API والبيانات والاختبار والنشر. تشمل أعمالي تطبيقات React وTypeScript مع Node.js وtRPC وDrizzle، إلى جانب مشاريع Flutter وKotlin. أركّز على الواجهات ثنائية اللغة، والتجارب التي تعمل دون اتصال، والكود الواضح والتسليم القابل للفحص.",
    },
    skillGroupTitles: ["Languages", "Front-end", "Back-end & data", "Quality & DevOps"],
    projectIds: ["linkme", "firdaws", "lastthread"],
  },
  mobile: {
    title: { en: "Mobile Developer", ar: "مطوّر تطبيقات موبايل" },
    summary: {
      en: "Mobile-focused developer building Android and cross-platform experiences with Flutter, Dart, Kotlin services and Capacitor. Project work includes Firdaws, a Flutter app with native Android adhan services, and web products packaged for Android. Also builds Arabic RTL interfaces and offline-capable PWAs.",
      ar: "مطوّر تطبيقات موبايل أعمل على تجارب Android ومتعددة المنصات باستخدام Flutter وDart وخدمات Kotlin وCapacitor. تشمل أعمالي تطبيق الفردوس بـ Flutter مع خدمات Android أصلية لتنبيهات الأذان، وتطبيقات ويب مُغلّفة لأندرويد. كما أبني واجهات عربية RTL وتطبيقات PWA تعمل دون اتصال.",
    },
    skillGroupTitles: ["Languages", "Mobile", "Quality & DevOps"],
    projectIds: ["firdaws", "lastthread", "cheese"],
  },
  frontend: {
    title: { en: "Front-end Developer", ar: "مطوّر واجهات أمامية" },
    summary: {
      en: "Front-end developer building web interfaces and interactive products with React, TypeScript, Vite, HTML and CSS. Project work spans learning platforms and games, with Arabic RTL, bilingual UX and offline-capable PWA experiences. The toolkit includes state management, motion and interactive graphics used across shipped projects.",
      ar: "مطوّر واجهات أمامية أبني واجهات ويب ومنتجات تفاعلية باستخدام React وTypeScript وVite وHTML وCSS. تشمل مشاريعي منصات تعلّم وألعابًا، مع دعم العربية وRTL وتجارب PWA تعمل دون اتصال. أستخدم أدوات إدارة الحالة والحركة والرسوميات التفاعلية الموجودة في المشاريع المُطلَقة.",
    },
    skillGroupTitles: ["Languages", "Front-end", "Graphics & games"],
    projectIds: ["linkme", "lastthread", "cheese"],
  },
};
