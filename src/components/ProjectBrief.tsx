import { useEffect, useRef, useState, type FormEvent } from "react";
import { useI18n, type Bi } from "../i18n";
import {
  generateBriefMessage,
  PROJECT_TYPES,
  validateBrief,
  type BriefField,
  type BriefValidationError,
  type GeneratedBriefMessage,
  type ProjectBriefInput,
  type ProjectType,
} from "../lib/brief";
import {
  briefIdentity,
  browserContactStorage,
  CONTACT_TIMEOUT_MS,
  cooldownRemaining,
  isContactConfigured,
  loadContactConfig,
  markContactAccepted,
  readContactCooldown,
  sendContactMessage,
  type ContactConfig,
  type ContactFailureReason,
} from "../lib/contact-transport";
import { mountHCaptcha, removeHCaptcha, resetHCaptcha, type HCaptchaApi } from "../lib/contact-captcha";
import type { ContactBriefIntent } from "../lib/contact-intent";
import "./project-brief.css";

const labels = {
  eyebrow: { en: "A useful starting point", ar: "بداية واضحة للتواصل" },
  heading: { en: "Tell me a little about your project", ar: "أخبرني قليلًا عن مشروعك" },
  intro: { en: "Share the essentials and review the message before choosing how to send it.", ar: "شارك التفاصيل الأساسية وراجع الرسالة قبل اختيار طريقة إرسالها." },
  requiredNote: { en: "Fields marked * are required.", ar: "الحقول المميزة بعلامة * مطلوبة." },
  name: { en: "Name (optional)", ar: "الاسم (اختياري)" },
  nameHint: { en: "Up to 100 characters.", ar: "حتى ١٠٠ حرف." },
  email: { en: "Email (optional)", ar: "البريد الإلكتروني (اختياري)" },
  emailHint: { en: "Add a reply address if you want a response by email; up to 254 characters.", ar: "أضف عنوانًا للرد إذا رغبت في تلقي رد بالبريد؛ حتى ٢٥٤ حرفًا." },
  projectType: { en: "Project type", ar: "نوع المشروع" },
  chooseType: { en: "Choose a type", ar: "اختر النوع" },
  budget: { en: "Budget and currency (optional)", ar: "الميزانية والعملة (اختياري)" },
  budgetHint: { en: "Free text—include any range and currency you have in mind. Leave blank if undecided; no price is estimated.", ar: "نص حر — اذكر النطاق والعملة التي تفضلها. اتركه فارغًا إن لم تقرر؛ لن تُقدّر أي تكلفة." },
  timeframe: { en: "Timeframe (optional)", ar: "الإطار الزمني (اختياري)" },
  timeframeHint: { en: "A target date or general timeframe; up to 100 characters.", ar: "موعد مستهدف أو إطار زمني عام؛ حتى ١٠٠ حرف." },
  description: { en: "Short description", ar: "وصف مختصر" },
  descriptionHint: { en: "Required: 20–2,000 characters. Please avoid sensitive personal information.", ar: "مطلوب: من ٢٠ إلى ٢٠٠٠ حرف. يُرجى تجنب المعلومات الشخصية الحساسة." },
  descriptionCount: { en: "{count} / 2,000 characters", ar: "{count} / ٢٠٠٠ حرف" },
  submit: { en: "Generate brief preview", ar: "أنشئ معاينة للملخص" },
  errorsPresent: { en: "Please review the highlighted fields and correct the errors.", ar: "يرجى مراجعة الحقول المحددة وتصحيح الأخطاء." },
  previewReady: { en: "Preview ready. Nothing has been sent.", ar: "المعاينة جاهزة. لم يتم إرسال أي شيء." },
  previewTitle: { en: "Review your message", ar: "راجع رسالتك" },
  previewNote: { en: "Review the text below. You can open an email draft or copy it; direct sending is optional and requires your consent.", ar: "راجع النص أدناه. يمكنك فتح مسودة بريد أو نسخ النص؛ الإرسال المباشر اختياري ويتطلب موافقتك." },
  previewAcceptedNote: { en: "Web3Forms accepted this brief for processing. That confirms provider receipt, not mailbox delivery or a reply; the email draft and copy options remain available.", ar: "قبل Web3Forms هذا الملخص للمعالجة. هذا يؤكد استلام المزود فقط، وليس وصوله إلى البريد أو ضمان الرد؛ تظل مسودة البريد وخيار النسخ متاحين." },
  openEmail: { en: "Open email draft", ar: "افتح مسودة البريد" },
  copy: { en: "Copy brief", ar: "انسخ الملخص" },
  copied: { en: "Brief copied. It has not been sent by this site.", ar: "نُسخ الملخص. لم يرسله هذا الموقع." },
  copiedAfterAccepted: { en: "Brief copied. The provider has already accepted this brief.", ar: "نُسخ الملخص. كان المزود قد قبل هذا الملخص بالفعل." },
  copyFailure: { en: "Could not copy automatically. Select and copy the preview text above; no email app is required.", ar: "تعذر النسخ تلقائيًا. حدّد نص المعاينة أعلاه وانسخه يدويًا؛ لا تحتاج إلى تطبيق بريد." },
  directTitle: { en: "Send directly (optional)", ar: "إرسال مباشر (اختياري)" },
  directIntro: { en: "Your message goes to Web3Forms; hCaptcha processes verification data to prevent spam. This site does not store your message locally. Avoid sensitive information.", ar: "تُرسل رسالتك إلى Web3Forms، ويعالج hCaptcha بيانات التحقق لمنع السبام. لا يخزن هذا الموقع رسالتك محليًا. تجنب المعلومات الحساسة." },
  privacy: { en: "Web3Forms may retain submissions for up to 3 years. Read its privacy policy.", ar: "قد يحتفظ Web3Forms بالرسائل لمدة تصل إلى ٣ سنوات. اقرأ سياسة الخصوصية." },
  quota: { en: "Web3Forms free plan: up to 250 submissions per month.", ar: "خطة Web3Forms المجانية: حتى ٢٥٠ إرسالًا شهريًا." },
  consent: { en: "I agree to share this message with Web3Forms and hCaptcha for sending and spam prevention.", ar: "أوافق على مشاركة هذه الرسالة مع Web3Forms وhCaptcha للإرسال ومنع الرسائل المزعجة." },
  captchaLabel: { en: "Complete the hCaptcha checkbox before sending.", ar: "أكمل مربع hCaptcha قبل الإرسال." },
  send: { en: "Send via Web3Forms", ar: "أرسل عبر Web3Forms" },
  sending: { en: "Sending…", ar: "جارٍ الإرسال…" },
  unconfigured: { en: "Direct sending is not configured yet. The owner must activate Web3Forms and add its public access key; use the email draft or copy option below.", ar: "الإرسال المباشر غير مُعد بعد. يجب على المالك تفعيل Web3Forms وإضافة مفتاح الوصول العام؛ استخدم مسودة البريد أو خيار النسخ أدناه." },
  configLoading: { en: "Checking direct-send setup…", ar: "جارٍ التحقق من إعداد الإرسال المباشر…" },
  configError: { en: "Direct sending setup could not be checked. No message was sent; use the email draft or copy option.", ar: "تعذر التحقق من إعداد الإرسال المباشر. لم تُرسل رسالة؛ استخدم مسودة البريد أو خيار النسخ." },
  accepted: { en: "Provider accepted the brief. This is not a mailbox-delivery guarantee.", ar: "قبل المزود الملخص. هذا لا يضمن وصوله إلى صندوق البريد." },
  pending: { en: "Sending securely…", ar: "جارٍ الإرسال بأمان…" },
  consentRequired: { en: "Please give consent before direct sending.", ar: "يرجى الموافقة قبل الإرسال المباشر." },
  captchaRequired: { en: "Complete hCaptcha before sending.", ar: "أكمل hCaptcha قبل الإرسال." },
  captchaError: { en: "hCaptcha could not load. Try again, or use the email draft/copy fallback; no automatic retry was made.", ar: "تعذر تحميل hCaptcha. حاول مجددًا أو استخدم مسودة البريد/خيار النسخ؛ لم تتم إعادة المحاولة تلقائيًا." },
  captchaExpired: { en: "The hCaptcha check expired. Complete it again before sending.", ar: "انتهت صلاحية hCaptcha. أكمله مرة أخرى قبل الإرسال." },
  honeypot: { en: "This message could not be sent. Use the email draft or copy fallback.", ar: "تعذر إرسال هذه الرسالة. استخدم مسودة البريد أو خيار النسخ." },
  rateLimit: { en: "The provider rate limit was reached. Wait a moment or use the email draft/copy fallback.", ar: "تم الوصول إلى حد المزود. انتظر قليلًا أو استخدم مسودة البريد/خيار النسخ." },
  localCooldown: { en: "Please wait a few seconds before trying another direct send.", ar: "يرجى الانتظار بضع ثوانٍ قبل محاولة إرسال مباشر آخر." },
  badRequest: { en: "The provider rejected the request. Check the brief and hCaptcha, or use the email draft/copy fallback.", ar: "رفض المزود الطلب. تحقق من الملخص وhCaptcha أو استخدم مسودة البريد/خيار النسخ." },
  forbidden: { en: "The provider refused this request. The owner may need to check Web3Forms setup; use the email draft/copy fallback.", ar: "رفض المزود هذا الطلب. قد يحتاج المالك إلى مراجعة إعداد Web3Forms؛ استخدم مسودة البريد/خيار النسخ." },
  setup: { en: "Direct sending is not active. The owner must finish Web3Forms setup; use the email draft/copy fallback.", ar: "الإرسال المباشر غير نشط. يجب على المالك إكمال إعداد Web3Forms؛ استخدم مسودة البريد/خيار النسخ." },
  network: { en: "The network request failed. Nothing was confirmed as sent; use the email draft/copy fallback.", ar: "فشل طلب الشبكة. لم يُؤكد إرسال أي شيء؛ استخدم مسودة البريد/خيار النسخ." },
  timeout: { en: "The request timed out. Nothing was confirmed as sent; use the email draft/copy fallback.", ar: "انتهت مهلة الطلب. لم يُؤكد إرسال أي شيء؛ استخدم مسودة البريد/خيار النسخ." },
  unknown: { en: "The provider returned an unrecognized response. Nothing was confirmed as sent; use the email draft/copy fallback.", ar: "أعاد المزود استجابة غير معروفة. لم يُؤكد إرسال أي شيء؛ استخدم مسودة البريد/خيار النسخ." },
  typeNames: {
    web: { en: "Web", ar: "ويب" },
    mobile: { en: "Mobile", ar: "موبايل" },
    game: { en: "Game", ar: "لعبة" },
    job: { en: "Job opportunity", ar: "فرصة عمل" },
    other: { en: "Other", ar: "أخرى" },
  },
} satisfies Record<string, Bi | Record<ProjectType, Bi>>;

const validationLabels: Record<BriefValidationError, Bi> = {
  nameTooLong: { en: "Name must be 100 characters or fewer.", ar: "يجب ألا يزيد الاسم عن ١٠٠ حرف." },
  emailTooLong: { en: "Email must be 254 characters or fewer.", ar: "يجب ألا يزيد البريد الإلكتروني عن ٢٥٤ حرفًا." },
  emailInvalid: { en: "Enter a valid email address or leave this field empty.", ar: "أدخل بريدًا إلكترونيًا صحيحًا أو اترك الحقل فارغًا." },
  projectTypeRequired: { en: "Choose a project type.", ar: "اختر نوع المشروع." },
  projectTypeInvalid: { en: "Choose one of the listed project types.", ar: "اختر نوعًا من الأنواع المعروضة." },
  budgetTooLong: { en: "Budget must be 100 characters or fewer.", ar: "يجب ألا تزيد الميزانية عن ١٠٠ حرف." },
  timeframeTooLong: { en: "Timeframe must be 100 characters or fewer.", ar: "يجب ألا يزيد الإطار الزمني عن ١٠٠ حرف." },
  descriptionRequired: { en: "Add a short description.", ar: "أضف وصفًا مختصرًا." },
  descriptionTooShort: { en: "Description must be at least 20 characters.", ar: "يجب ألا يقل الوصف عن ٢٠ حرفًا." },
  descriptionTooLong: { en: "Description must be 2,000 characters or fewer.", ar: "يجب ألا يزيد الوصف عن ٢٠٠٠ حرف." },
};

const initialBrief: ProjectBriefInput = { name: "", email: "", projectType: "", budget: "", timeframe: "", description: "" };
const fieldIds: Record<BriefField, string> = { name: "project-brief-name", email: "project-brief-email", projectType: "project-brief-type", budget: "project-brief-budget", timeframe: "project-brief-timeframe", description: "project-brief-description" };
const fieldOrder: BriefField[] = ["name", "email", "projectType", "budget", "timeframe", "description"];
const failureLabels: Record<Exclude<ContactFailureReason, "missing-config" | "consent-required" | "captcha-required">, Bi> = {
  setup: labels.setup,
  captcha: labels.captchaError,
  "bad-request": labels.badRequest,
  forbidden: labels.forbidden,
  "rate-limit": labels.rateLimit,
  network: labels.network,
  timeout: labels.timeout,
  unknown: labels.unknown,
};

function formatWait(ms: number, lang: "en" | "ar") {
  return lang === "ar" ? ` ${Math.ceil(ms / 1000)} ثوانٍ` : ` ${Math.ceil(ms / 1000)} seconds`;
}

type ProjectBriefProps = { intent?: ContactBriefIntent | null };

export function ProjectBrief({ intent = null }: ProjectBriefProps) {
  const { pick, lang } = useI18n();
  const [brief, setBrief] = useState<ProjectBriefInput>(initialBrief);
  const [errors, setErrors] = useState<Partial<Record<BriefField, BriefValidationError>>>({});
  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState<GeneratedBriefMessage | null>(null);
  const [previewIdentity, setPreviewIdentity] = useState("");
  const [acceptedIdentities, setAcceptedIdentities] = useState<Set<string>>(() => new Set());
  const [copyFailed, setCopyFailed] = useState(false);
  const [config, setConfig] = useState<ContactConfig | null>(null);
  const [configState, setConfigState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaError, setCaptchaError] = useState(false);
  const [pending, setPending] = useState(false);
  const [botcheck, setBotcheck] = useState("");
  const [lastAcceptedAt, setLastAcceptedAt] = useState<number | null>(() => readContactCooldown(browserContactStorage()));
  const fieldRefs = useRef<Record<BriefField, HTMLElement | null>>({ name: null, email: null, projectType: null, budget: null, timeframe: null, description: null });
  const configRequestRef = useRef<Promise<ContactConfig> | null>(null);
  const captchaContainerRef = useRef<HTMLDivElement | null>(null);
  const captchaApiRef = useRef<HCaptchaApi | null>(null);
  const captchaWidgetIdRef = useRef<string | number | null>(null);
  const requestIdRef = useRef(0);
  const requestControllerRef = useRef<AbortController | null>(null);
  const appliedIntentRef = useRef<string | null>(null);

  useEffect(() => {
    if (!intent || appliedIntentRef.current === intent.key) return;
    appliedIntentRef.current = intent.key;
    setBrief((current) => {
      const hasUserInput = Object.values(current).some((value) => value.trim().length > 0);
      return hasUserInput ? current : { ...current, projectType: intent.projectType };
    });
  }, [intent]);

  const ensureConfig = () => {
    if (configState === "loading" && configRequestRef.current) return configRequestRef.current;
    if (configState === "ready" || configState === "error") return Promise.resolve(config);
    setConfigState("loading");
    const request = loadContactConfig()
      .then((next) => { setConfig(next); setConfigState("ready"); return next; })
      .catch((error) => { setConfigState("error"); throw error; })
      .finally(() => { configRequestRef.current = null; });
    configRequestRef.current = request;
    return request;
  };

  const resetCaptcha = () => {
    resetHCaptcha(captchaApiRef.current, captchaWidgetIdRef.current);
    setCaptchaToken("");
  };

  useEffect(() => {
    setCaptchaError(false);
    resetCaptcha();
    captchaApiRef.current = null;
    captchaWidgetIdRef.current = null;
    if (!preview || !config || !isContactConfigured(config) || !consentAccepted || !captchaContainerRef.current) return;
    let cancelled = false;
    void mountHCaptcha(captchaContainerRef.current, {
      sitekey: config.captcha.sitekey,
      onToken: (token) => { if (!cancelled) { setCaptchaError(false); setCaptchaToken(token); } },
      onExpired: () => { if (!cancelled) { setCaptchaToken(""); setCaptchaError(false); setStatus(pick(labels.captchaExpired)); } },
      onError: () => { if (!cancelled) { setCaptchaToken(""); setCaptchaError(true); } },
    }).then(({ api, widgetId }) => {
      if (cancelled) { removeHCaptcha(api, widgetId); return; }
      captchaApiRef.current = api;
      captchaWidgetIdRef.current = widgetId;
    }).catch(() => { if (!cancelled) { setCaptchaToken(""); setCaptchaError(true); } });
    return () => {
      cancelled = true;
      resetHCaptcha(captchaApiRef.current, captchaWidgetIdRef.current);
      removeHCaptcha(captchaApiRef.current, captchaWidgetIdRef.current);
      captchaApiRef.current = null;
      captchaWidgetIdRef.current = null;
    };
  }, [preview, config, consentAccepted, lang]);

  useEffect(() => () => {
    requestControllerRef.current?.abort();
    resetHCaptcha(captchaApiRef.current, captchaWidgetIdRef.current);
    removeHCaptcha(captchaApiRef.current, captchaWidgetIdRef.current);
  }, []);

  const setField = <Field extends BriefField>(field: Field, value: ProjectBriefInput[Field]) => {
    setBrief((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setPreview(null);
    setPreviewIdentity("");
    setConsentAccepted(false);
    setCaptchaToken("");
    setStatus("");
    setCopyFailed(false);
  };

  const errorMessage = (field: BriefField) => {
    const error = errors[field];
    return error ? pick(validationLabels[error]) : "";
  };
  const describedBy = (field: BriefField, hintId: string) => errors[field] ? `${hintId} ${fieldIds[field]}-error` : hintId;
  const errorElement = (field: BriefField) => {
    const message = errorMessage(field);
    return message ? <span className="project-brief__error" id={`${fieldIds[field]}-error`}>{message}</span> : null;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCopyFailed(false);
    const result = validateBrief(brief);
    setErrors(result.errors);
    if (!result.valid) {
      setPreview(null);
      setPreviewIdentity("");
      setStatus(pick(labels.errorsPresent));
      const firstInvalid = fieldOrder.find((field) => result.errors[field]);
      if (firstInvalid) fieldRefs.current[firstInvalid]?.focus();
      return;
    }
    const nextPreview = generateBriefMessage(brief, lang);
    const identity = briefIdentity(brief);
    setPreview(nextPreview);
    setPreviewIdentity(identity);
    setConsentAccepted(false);
    setCaptchaToken("");
    if (acceptedIdentities.has(identity)) setStatus(pick(labels.accepted));
    else setStatus(pick(labels.previewReady));
    void ensureConfig().catch(() => undefined);
  };

  const copyPreview = async () => {
    if (!preview) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(`${preview.subject}\n\n${preview.body}`);
      setCopyFailed(false);
      setStatus(pick(acceptedIdentities.has(previewIdentity) ? labels.copiedAfterAccepted : labels.copied));
    } catch {
      setCopyFailed(true);
      setStatus(pick(labels.copyFailure));
    }
  };

  const sendDirect = async () => {
    if (!preview || !previewIdentity || pending || requestControllerRef.current) return;
    if (acceptedIdentities.has(previewIdentity)) { setStatus(pick(labels.accepted)); return; }
    if (!config) { setStatus(pick(configState === "error" ? labels.configError : labels.unconfigured)); return; }
    if (!isContactConfigured(config)) { setStatus(pick(labels.unconfigured)); return; }
    if (!consentAccepted) { setStatus(pick(labels.consentRequired)); return; }
    if (!captchaToken) { setStatus(pick(captchaError ? labels.captchaError : labels.captchaRequired)); return; }
    if (botcheck) { setStatus(pick(labels.honeypot)); return; }
    const remaining = cooldownRemaining(lastAcceptedAt);
    if (remaining) { setStatus(`${pick(labels.localCooldown)}${formatWait(remaining, lang)}.`); return; }

    const requestId = ++requestIdRef.current;
    const controller = new AbortController();
    requestControllerRef.current = controller;
    setPending(true);
    setStatus(pick(labels.pending));
    try {
      const result = await sendContactMessage({
        config,
        fields: { name: brief.name, email: brief.email },
        preview,
        consentAccepted,
        captchaToken,
        signal: controller.signal,
        timeoutMs: CONTACT_TIMEOUT_MS,
      });
      if (requestId !== requestIdRef.current || controller.signal.aborted) return;
      resetCaptcha();
      if (result.ok) {
        const acceptedAt = Date.now();
        setAcceptedIdentities((current) => new Set(current).add(previewIdentity));
        setLastAcceptedAt(acceptedAt);
        markContactAccepted(browserContactStorage(), acceptedAt);
        setStatus(pick(labels.accepted));
      } else if (result.reason === "missing-config") setStatus(pick(labels.unconfigured));
      else if (result.reason === "consent-required") setStatus(pick(labels.consentRequired));
      else if (result.reason === "captcha-required") setStatus(pick(labels.captchaRequired));
      else setStatus(pick(failureLabels[result.reason] ?? labels.unknown));
    } finally {
      if (requestId === requestIdRef.current) {
        requestControllerRef.current = null;
        setPending(false);
      }
    }
  };

  const directConfigured = isContactConfigured(config);

  return (
    <div className="project-brief" data-brief-intent={intent?.key}>
      <header className="project-brief__header">
        <p className="project-brief__eyebrow">{pick(labels.eyebrow)}</p>
        <h3 className="project-brief__title">{pick(labels.heading)}</h3>
        <p className="project-brief__intro">{pick(labels.intro)}</p>
      </header>

      <form noValidate onSubmit={handleSubmit}>
        <fieldset disabled={pending} className="project-brief__fieldset">
          <legend className="project-brief__required-note">{pick(labels.requiredNote)}</legend>
          <div className="project-brief__fields">
            <div className="project-brief__field">
              <label className="project-brief__label" htmlFor={fieldIds.name}>{pick(labels.name)}</label>
              <input autoComplete="name" className="project-brief__control" id={fieldIds.name} maxLength={100} name="name" ref={(node) => { fieldRefs.current.name = node; }} aria-describedby={describedBy("name", `${fieldIds.name}-hint`)} aria-invalid={Boolean(errors.name)} value={brief.name} onChange={(event) => setField("name", event.currentTarget.value)} />
              <span className="project-brief__hint" id={`${fieldIds.name}-hint`}>{pick(labels.nameHint)}</span>{errorElement("name")}
            </div>
            <div className="project-brief__field">
              <label className="project-brief__label" htmlFor={fieldIds.email}>{pick(labels.email)}</label>
              <input autoComplete="email" className="project-brief__control" id={fieldIds.email} maxLength={254} name="email" ref={(node) => { fieldRefs.current.email = node; }} type="email" dir="ltr" aria-describedby={describedBy("email", `${fieldIds.email}-hint`)} aria-invalid={Boolean(errors.email)} value={brief.email} onChange={(event) => setField("email", event.currentTarget.value)} />
              <span className="project-brief__hint" id={`${fieldIds.email}-hint`}>{pick(labels.emailHint)}</span>{errorElement("email")}
            </div>
            <div className="project-brief__field">
              <label className="project-brief__label" htmlFor={fieldIds.projectType}>{pick(labels.projectType)} <span className="project-brief__required-mark" aria-hidden="true">*</span></label>
              <select className="project-brief__control" id={fieldIds.projectType} name="projectType" required ref={(node) => { fieldRefs.current.projectType = node; }} aria-describedby={describedBy("projectType", `${fieldIds.projectType}-hint`)} aria-invalid={Boolean(errors.projectType)} value={brief.projectType} onChange={(event) => setField("projectType", event.currentTarget.value as ProjectType | "")}>
                <option value="">{pick(labels.chooseType)}</option>{PROJECT_TYPES.map((type) => <option key={type} value={type}>{pick(labels.typeNames[type])}</option>)}
              </select>
              <span className="project-brief__hint" id={`${fieldIds.projectType}-hint`}>{pick(labels.projectType)}</span>{errorElement("projectType")}
            </div>
            <div className="project-brief__field">
              <label className="project-brief__label" htmlFor={fieldIds.budget}>{pick(labels.budget)}</label>
              <input className="project-brief__control" id={fieldIds.budget} maxLength={100} name="budget" ref={(node) => { fieldRefs.current.budget = node; }} aria-describedby={describedBy("budget", `${fieldIds.budget}-hint`)} aria-invalid={Boolean(errors.budget)} value={brief.budget} onChange={(event) => setField("budget", event.currentTarget.value)} />
              <span className="project-brief__hint" id={`${fieldIds.budget}-hint`}>{pick(labels.budgetHint)}</span>{errorElement("budget")}
            </div>
            <div className="project-brief__field">
              <label className="project-brief__label" htmlFor={fieldIds.timeframe}>{pick(labels.timeframe)}</label>
              <input className="project-brief__control" id={fieldIds.timeframe} maxLength={100} name="timeframe" ref={(node) => { fieldRefs.current.timeframe = node; }} aria-describedby={describedBy("timeframe", `${fieldIds.timeframe}-hint`)} aria-invalid={Boolean(errors.timeframe)} value={brief.timeframe} onChange={(event) => setField("timeframe", event.currentTarget.value)} />
              <span className="project-brief__hint" id={`${fieldIds.timeframe}-hint`}>{pick(labels.timeframeHint)}</span>{errorElement("timeframe")}
            </div>
            <div className="project-brief__field project-brief__field--wide">
              <label className="project-brief__label" htmlFor={fieldIds.description}>{pick(labels.description)} <span className="project-brief__required-mark" aria-hidden="true">*</span></label>
              <textarea className="project-brief__control project-brief__control--textarea" id={fieldIds.description} maxLength={2000} minLength={20} name="description" required ref={(node) => { fieldRefs.current.description = node; }} aria-describedby={describedBy("description", `${fieldIds.description}-hint`)} aria-invalid={Boolean(errors.description)} value={brief.description} onChange={(event) => setField("description", event.currentTarget.value)} />
              <span className="project-brief__hint" id={`${fieldIds.description}-hint`}>{pick(labels.descriptionHint)}</span>
              <span className="project-brief__count" aria-live="off">{pick(labels.descriptionCount).replace("{count}", String(brief.description.length))}</span>{errorElement("description")}
            </div>
          </div>
          <div className="project-brief__honeypot" aria-hidden="true">
            <label htmlFor="project-brief-company">Company</label>
            <input id="project-brief-company" name="botcheck" tabIndex={-1} autoComplete="off" value={botcheck} onChange={(event) => setBotcheck(event.currentTarget.value)} />
          </div>
          <div className="project-brief__form-actions"><button className="project-brief__button" type="submit">{pick(labels.submit)}</button></div>
        </fieldset>
      </form>

      <p className="project-brief__status" role="status" aria-live="polite" aria-atomic="true">{status}</p>

      {preview && (
        <section className="project-brief__preview" aria-labelledby="project-brief-preview-title">
          <h4 className="project-brief__preview-title" id="project-brief-preview-title">{pick(labels.previewTitle)}</h4>
          <p className="project-brief__preview-note">{acceptedIdentities.has(previewIdentity) ? pick(labels.previewAcceptedNote) : pick(labels.previewNote)}</p>
          <pre className="project-brief__text" dir="auto">{`${preview.subject}\n\n${preview.body}`}</pre>
          <div className="project-brief__preview-actions">
            <a className="project-brief__link" href={preview.mailto}>{pick(labels.openEmail)}</a>
            <button className="project-brief__button" type="button" onClick={copyPreview}>{pick(labels.copy)}</button>
          </div>
          {copyFailed && <p className="project-brief__copy-failure">{pick(labels.copyFailure)}</p>}

          <div className="project-brief__direct" aria-labelledby="project-brief-direct-title">
            <h5 className="project-brief__direct-title" id="project-brief-direct-title">{pick(labels.directTitle)}</h5>
            <p className="project-brief__direct-intro">{pick(labels.directIntro)} <a href="https://web3forms.com/privacy" target="_blank" rel="noreferrer">{pick(labels.privacy)}</a></p>
            <p className="project-brief__quota">{pick(labels.quota)}</p>
            {configState === "loading" && <p className="project-brief__hint">{pick(labels.configLoading)}</p>}
            {configState === "error" && <p className="project-brief__send-error" role="alert">{pick(labels.configError)}</p>}
            {configState === "ready" && !directConfigured && <p className="project-brief__send-error" role="alert">{pick(labels.unconfigured)}</p>}
            {directConfigured && (
              <>
                <label className="project-brief__consent"><input type="checkbox" checked={consentAccepted} disabled={pending || acceptedIdentities.has(previewIdentity)} onChange={(event) => setConsentAccepted(event.currentTarget.checked)} /> <span>{pick(labels.consent)}</span></label>
                <p className="project-brief__captcha-label">{pick(labels.captchaLabel)}</p>
                {consentAccepted && <div className="project-brief__captcha" ref={captchaContainerRef} aria-live="polite" />}
                {captchaError && <p className="project-brief__send-error" role="alert">{pick(labels.captchaError)}</p>}
                <button className="project-brief__button project-brief__send" type="button" disabled={pending || acceptedIdentities.has(previewIdentity) || !consentAccepted || !captchaToken} onClick={sendDirect}>{pick(pending ? labels.sending : labels.send)}</button>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
