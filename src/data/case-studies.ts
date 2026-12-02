import type { Bi } from "../i18n";

export interface DesignDecision {
  title: Bi;
  rationale: Bi;
}

export interface DecisionFigure {
  src: string;
  alt: Bi;
  caption: Bi;
  sharedAlt: Bi;
  sharedCaption: Bi;
}

export interface CaseStudyData {
  reading: { built: Bi; why: Bi; tryLabel: Bi; contactLabel: Bi };
  challenge: Bi;
  approach: Bi[];
  decisions: DesignDecision[];
  decisionFigure: DecisionFigure;
  outcome: Bi;
  evidence: { label: Bi; detail: Bi }[];
}

/** Case-study copy is based only on the verified project and highlight records. */
export const caseStudies: Record<string, CaseStudyData> = {
  linkme: {
    reading: {
      built: { en: "I built an English-learning platform with lessons in Egyptian Arabic and a pronunciation lab.", ar: "بنيت منصة لتعلّم الإنجليزي بشرح بالمصري ومعمل لتدريب النطق." },
      why: { en: "The welcome screen puts the four learning paths side by side, so a learner can pick a starting point without a separate introduction.", ar: "حطّيت مسارات التعلّم الأربعة جنب بعض في شاشة الترحيب، علشان المتعلّم يختار منين يبدأ من غير مقدّمة طويلة." },
      tryLabel: { en: "Explore the learning paths", ar: "استكشف مسارات التعلّم" },
      contactLabel: { en: "Discuss a similar platform", ar: "نتكلم عن منصة مشابهة" },
    },
    challenge: {
      en: "Design an English-learning web product for Egyptians that brings guided learning, pronunciation practice and continued study into one coherent experience.",
      ar: "تصميم منتج ويب لتعلّم الإنجليزية للمصريين يجمع التعلّم الموجّه وممارسة النطق والاستمرار في الدراسة ضمن تجربة واحدة متماسكة.",
    },
    approach: [
      {
        en: "Built the platform with React 19 and TypeScript, using tRPC, Drizzle and Express across its application stack.",
        ar: "بُنيت المنصة باستخدام React 19 وTypeScript، مع tRPC وDrizzle وExpress ضمن بنية التطبيق.",
      },
      {
        en: "Combined two cartoon mentors with an AI pronunciation lab that returns a 0–100% score and instant feedback, alongside streaks, XP and badges.",
        ar: "تجمع المنصة مرشدين كرتونيين مع معمل نطق بالذكاء الاصطناعي يعرض درجة من ٠ إلى ١٠٠٪ وملاحظات فورية، إلى جانب سلاسل الالتزام ونقاط الخبرة والأوسمة.",
      },
      {
        en: "Included learning tracks from beginner through IELTS Band 7 and Business English, with GitHub Actions CI and a Docker setup.",
        ar: "تضمّن العمل مسارات من مستوى المبتدئ حتى IELTS Band 7 وإنجليزي الأعمال، مع CI عبر GitHub Actions وإعداد Docker.",
      },
    ],
    decisions: [
      {
        title: {
          en: "Put the learning loop on one welcoming home screen",
          ar: "جمع دورة التعلّم في شاشة بداية ترحّب بالمستخدم",
        },
        rationale: {
          en: "I placed the Egyptian Arabic welcome next to the four study paths so a learner can choose where to start without reading a separate introduction. Pronunciation practice is part of the same platform, not a second product.",
          ar: "حطّيت الترحيب بالمصري جنب مسارات التعلّم الأربعة، علشان المتعلّم يختار منين يبدأ من غير ما يقرأ مقدّمة منفصلة. وخلّيت تدريب النطق جوّه نفس المنصة بدل ما يبقى منتج تاني.",
        },
      },
    ],
    decisionFigure: {
      src: "img/shot-linkme.webp",
      sharedAlt: { en: "Link Me\u2019s learning home screen welcomes the learner in Egyptian Arabic.", ar: "شاشة البداية في Link Me بترحيب بالمصري يقدّم تجربة تعلّم الإنجليزي." },
      sharedCaption: { en: "The welcome screen introduces the platform before the learner chooses a next step.", ar: "شاشة الترحيب بتعرّف المتعلّم على المنصة قبل ما يختار خطوته الجاية." },
      alt: {
        en: "Link Me landing screen showing an Egyptian Arabic learning message beside Grammar, Speaking, Business and IELTS track cards.",
        ar: "شاشة البداية في Link Me وتعرض رسالة تعليمية بالمصرية إلى جانب بطاقات مسارات Grammar وSpeaking وBusiness وIELTS.",
      },
      caption: {
        en: "Real screenshot of Link Me’s landing screen: the Egyptian Arabic headline sits beside Grammar, Speaking, Business and IELTS track cards.",
        ar: "لقطة شاشة حقيقية من شاشة بداية Link Me: يظهر العنوان باللهجة المصرية بجوار بطاقات مسارات Grammar وSpeaking وBusiness وIELTS.",
      },
    },
    outcome: {
      en: "Delivered a live English-learning web platform with guided tracks, pronunciation practice and study-continuity features; the project is deployed on Vercel.",
      ar: "تم تسليم منصة ويب حيّة لتعلّم الإنجليزية تضم مسارات موجّهة وممارسة للنطق وميزات تساعد على مواصلة الدراسة؛ والمشروع منشور على Vercel.",
    },
    evidence: [
      {
        label: { en: "Pronunciation lab", ar: "معمل النطق" },
        detail: {
          en: "Speak into the microphone to receive a 0–100% pronunciation score with instant feedback.",
          ar: "التحدث عبر الميكروفون للحصول على درجة لدقة النطق من ٠ إلى ١٠٠٪ مع ملاحظات فورية.",
        },
      },
      {
        label: { en: "Mentor content", ar: "محتوى المرشدين" },
        detail: {
          en: "Two cartoon mentors, Yassin and Khadija, and a bank of 1,000+ encouragement phrases.",
          ar: "مرشدان كرتونيان، ياسين وخديجة، وبنك يضم أكثر من ١٠٠٠ عبارة تشجيعية.",
        },
      },
      {
        label: { en: "Learning tracks", ar: "المسارات التعليمية" },
        detail: {
          en: "Tracks run from beginner level to IELTS Band 7 and Business English.",
          ar: "تمتد المسارات من مستوى المبتدئ إلى IELTS Band 7 وإنجليزي الأعمال.",
        },
      },
    ],
  },
  firdaws: {
    reading: {
      built: { en: "I built a prayer companion for Android and the web that brings prayer times, Qibla and daily readings together.", ar: "بنيت رفيق صلاة لأندرويد والويب بيجمع المواقيت والقبلة والورد اليومي." },
      why: { en: "I shared the screens in Flutter but kept the adhan alarms in native Kotlin: the web gets the same interface, while Android handles its own alerts.", ar: "بنيت الشاشات المشتركة بـFlutter وخلّيت تنبيهات الأذان في Kotlin، علشان الويب يعرض نفس الواجهة وأندرويد يتولّى التنبيهات بنفسه." },
      tryLabel: { en: "See the next prayer in the web app", ar: "شوف الصلاة الجاية في نسخة الويب" },
      contactLabel: { en: "Discuss a similar app", ar: "نتكلم عن تطبيق مشابه" },
    },
    challenge: {
      en: "Shape daily prayer and devotional tools into a calm Arabic RTL companion that spans native Android alarms and a web release.",
      ar: "صياغة أدوات الصلاة والعبادات اليومية في رفيق عربي هادئ باتجاه RTL، يجمع تنبيهات أندرويد الأصلية ونسخة للويب.",
    },
    approach: [
      {
        en: "Built the application in Flutter and Dart, with native Kotlin services driving Android adhan alarms.",
        ar: "بُني التطبيق باستخدام Flutter وDart، مع خدمات Kotlin أصلية لتشغيل تنبيهات الأذان على أندرويد.",
      },
      {
        en: "Organized the experience around eight principal screens, including Today, Qibla, Hijri calendar, Tasbih and Prayer log.",
        ar: "نُظّمت التجربة حول ثماني شاشات أساسية، منها اليوم والقبلة والتقويم الهجري والسبحة وسجل الصلاة.",
      },
      {
        en: "Added four nature-inspired palettes with separate day and night colors; the Flutter Web release is built through GitHub Actions and served on GitHub Pages.",
        ar: "أُضيفت أربع لوحات ألوان مستوحاة من الطبيعة بألوان نهارية وليلية منفصلة؛ ويُبنى إصدار Flutter Web عبر GitHub Actions ويُعرض على GitHub Pages.",
      },
    ],
    decisions: [
      {
        title: {
          en: "Keep shared screens in Flutter and Android alarms in Kotlin",
          ar: "إبقاء الشاشات المشتركة في Flutter وتنبيهات أندرويد في Kotlin",
        },
        rationale: {
          en: "I built the prayer screens with Flutter and Dart, then kept Android adhan alarms in native Kotlin services. That lets the same companion ship to the web while the Android-specific alarm work stays in its native layer.",
          ar: "بنيت شاشات رفيق الصلاة بـFlutter وDart، وخلّيت تنبيهات الأذان على أندرويد في خدمات Kotlin أصلية. كده نفس الرفيق يشتغل على الويب، وتفضل وظيفة التنبيه الخاصة بأندرويد في طبقتها الأصلية.",
        },
      },
    ],
    decisionFigure: {
      src: "img/shot-firdaws.webp",
      sharedAlt: { en: "Firdaws Today screen showing the time until the next prayer above the daily prayer schedule.", ar: "شاشة اليوم في الفردوس، فيها الوقت المتبقي للصلاة الجاية وجدول مواقيت اليوم." },
      sharedCaption: { en: "The countdown sits above the daily schedule, putting the next prayer first.", ar: "العدّ التنازلي ظاهر قبل جدول المواقيت، علشان الصلاة الجاية تكون أول معلومة تقراها." },
      alt: {
        en: "Firdaws Arabic Today screen showing a next-prayer countdown, prayer-time timeline, Quran verse card and side navigation.",
        ar: "شاشة اليوم العربية في الفردوس وتعرض العدّ التنازلي للصلاة التالية وخط مواقيت الصلاة وبطاقة آية قرآنية وقائمة جانبية.",
      },
      caption: {
        en: "Real screenshot of Firdaws’s Arabic Today screen: the next-prayer countdown, prayer-time timeline, Quran verse card and side navigation are visible.",
        ar: "لقطة شاشة حقيقية من شاشة اليوم العربية في الفردوس: يظهر العدّ التنازلي للصلاة التالية وخط المواقيت وبطاقة آية قرآنية والقائمة الجانبية.",
      },
    },
    outcome: {
      en: "Delivered an Android and web prayer companion with prayer-time and devotional tools, a Quran and azkar library, and a 30-game hall.",
      ar: "تم تسليم رفيق للصلاة على أندرويد والويب يضم أدوات لمواقيت الصلاة والعبادات ومكتبة للقرآن والأذكار وقاعة بها ٣٠ لعبة.",
    },
    evidence: [
      {
        label: { en: "Eight principal screens", ar: "ثماني شاشات أساسية" },
        detail: {
          en: "Today, Qibla, Hijri calendar, Tasbih, Prayer log, Jannati, Support and Settings.",
          ar: "اليوم، والقبلة، والتقويم الهجري، والسبحة، وسجل الصلاة، وجنّاتي، والدعم، والإعدادات.",
        },
      },
      {
        label: { en: "Day and night themes", ar: "مظاهر النهار والليل" },
        detail: {
          en: "Four nature palettes—emerald, forest, water and sunset—with separate day and night colors.",
          ar: "أربع لوحات مستوحاة من الطبيعة — زمرد وغابة وماء وغروب — بألوان نهارية وليلية مستقلة.",
        },
      },
      {
        label: { en: "Android alarms", ar: "تنبيهات أندرويد" },
        detail: {
          en: "Adhan alarms run through native Kotlin services on Android.",
          ar: "تعمل تنبيهات الأذان عبر خدمات Kotlin أصلية على أندرويد.",
        },
      },
    ],
  },
  lastthread: {
    reading: {
      built: { en: "I wrote and built a detective game in Egyptian Arabic, set between Abis and Alexandria.", ar: "كتبت وطوّرت لعبة تحقيق بالمصري بتتنقّل بين أبيس وإسكندرية." },
      why: { en: "The story, saves and hints run in the browser without a server. I used Capacitor to bring that same investigation to Android instead of maintaining two games.", ar: "خلّيت القصة والحفظ والتلميحات يشتغلوا في المتصفّح من غير خادم، وغلّفت نفس التحقيق لأندرويد بـCapacitor بدل ما أعمل لعبتين." },
      tryLabel: { en: "Start a new investigation", ar: "ابدأ تحقيق جديد" },
      contactLabel: { en: "Discuss a similar game", ar: "نتكلم عن لعبة مشابهة" },
    },
    challenge: {
      en: "Create an Arabic-first noir investigation that players can explore through locations and clues in a browser, with a path to Android packaging.",
      ar: "إنشاء تحقيق نوار عربي أولًا يستكشف فيه اللاعبون المواقع والأدلة عبر المتصفح، مع إمكانية تغليفه لأندرويد.",
    },
    approach: [
      {
        en: "Built a fully Arabic RTL experience with Egyptian-dialect dialogue, an interactive map and a microbus that moves the case between Abis and Alexandria.",
        ar: "بُنيت التجربة بالعربية بالكامل واتجاه RTL، مع حوار بالعامية المصرية وخريطة تفاعلية وميكروباص ينقل التحقيق بين أبيس والإسكندرية.",
      },
      {
        en: "Generated the soundscape in code—drone, wind and evidence cues—rather than using audio files.",
        ar: "وُلّد المشهد الصوتي برمجيًا — الدرون والرياح ومؤثرات الأدلة — بدلًا من استخدام ملفات صوتية.",
      },
      {
        en: "Kept story, saves and hints working without a server; packaged the game for Android with Capacitor and a GitHub Actions build.",
        ar: "جُعلت القصة والحفظ والتلميحات تعمل دون خادم؛ وغُلّفت اللعبة لأندرويد عبر Capacitor مع بناء على GitHub Actions.",
      },
      {
        en: "Added Vitest unit tests and a headless Playwright smoke test that plays through the game.",
        ar: "أُضيفت اختبارات وحدات باستخدام Vitest واختبار smoke عبر Playwright في متصفح headless يلعب مراحل اللعبة.",
      },
    ],
    decisions: [
      {
        title: {
          en: "Make one Arabic-first, self-contained investigation",
          ar: "بناء تحقيق عربي أولًا ومكتفٍ بذاته",
        },
        rationale: {
          en: "I kept the story, saves and hints in the browser so the investigation can run without a server. I packaged that same game for Android with Capacitor rather than writing a second version of the Arabic dialogue and clues.",
          ar: "خلّيت القصة والحفظ والتلميحات جوّه المتصفّح علشان التحقيق يشتغل من غير خادم. وغلّفت نفس اللعبة لأندرويد بـCapacitor بدل ما أكتب نسخة تانية من الحوار العربي والأدلة.",
        },
      },
    ],
    decisionFigure: {
      src: "img/shot-lastthread.webp",
      sharedAlt: { en: "The Last Thread\u2019s Arabic title screen introduces the case and offers a new investigation.", ar: "شاشة العنوان العربية في الخيط الأخير، تعرض بداية القضية وزر تحقيق جديد." },
      sharedCaption: { en: "The title screen introduces your uncle\u2019s disappearance and lets you start the investigation.", ar: "من شاشة البداية تعرف إن خالك اختفى، ومنها تبدأ التحقيق بنفسك." },
      alt: {
        en: "The Last Thread Arabic title screen showing the red-thread mystery, Abis/Alexandria case label and New investigation and statistics entries.",
        ar: "شاشة العنوان العربية في الخيط الأخير وتعرض لغز الخيط الأحمر وبيان القضية أبيس/الإسكندرية وخياري تحقيق جديد والإحصاءات.",
      },
      caption: {
        en: "Real screenshot of The Last Thread’s Arabic title screen: the red-thread premise, the Abis/Alexandria case label and the New investigation and Statistics entries are visible.",
        ar: "لقطة شاشة حقيقية من شاشة عنوان الخيط الأخير العربية: تظهر فكرة الخيط الأحمر وبيان قضية أبيس/الإسكندرية وخيارا تحقيق جديد والإحصاءات.",
      },
    },
    outcome: {
      en: "Delivered a browser-playable Arabic noir investigation and an Android APK; the story, saves and hints work without a server.",
      ar: "تم تسليم لعبة تحقيق نوار عربية تعمل في المتصفح ونسخة APK لأندرويد؛ وتعمل القصة والحفظ والتلميحات دون خادم.",
    },
    evidence: [
      {
        label: { en: "Arabic-first investigation", ar: "تحقيق عربي أولًا" },
        detail: {
          en: "Fully Arabic RTL, Egyptian-dialect dialogue, an interactive map and travel between Abis and Alexandria.",
          ar: "عربية كاملة باتجاه RTL، وحوار بالعامية المصرية، وخريطة تفاعلية وتنقّل بين أبيس والإسكندرية.",
        },
      },
      {
        label: { en: "Generated soundscape", ar: "مشهد صوتي مولّد" },
        detail: {
          en: "Drone, wind and evidence cues are generated in code; the project uses no audio files.",
          ar: "يُولّد الدرون والرياح ومؤثرات اكتشاف الأدلة برمجيًا؛ ولا يستخدم المشروع ملفات صوتية.",
        },
      },
      {
        label: { en: "Offline story and Android build", ar: "قصة دون خادم وبناء أندرويد" },
        detail: {
          en: "Story, saves and hints work without a server; Capacitor packages the game as an Android APK.",
          ar: "تعمل القصة والحفظ والتلميحات دون خادم؛ ويغلّف Capacitor اللعبة كنسخة APK لأندرويد.",
        },
      },
    ],
  },
};

export function caseStudyPath(id: string, lang: "en" | "ar" = "en") {
  return lang === "ar" ? `/ar/projects/${id}/` : `/projects/${id}/`;
}
