import { useRef, useState, type FormEvent } from "react";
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
import "./project-brief.css";

const labels = {
  eyebrow: { en: "A useful starting point", ar: "بداية واضحة للتواصل" },
  heading: { en: "Tell me a little about your project", ar: "أخبرني قليلًا عن مشروعك" },
  intro: { en: "Share the essentials and review the message before opening an email draft.", ar: "شارك التفاصيل الأساسية وراجع الرسالة قبل فتح مسودة بريد إلكتروني." },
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
  previewNote: { en: "This only prepares a draft. Your email application sends it if you choose; nothing is sent automatically. If you do not use an email app, select and copy the text below.", ar: "هذه الخطوة تجهّز مسودة فقط. يرسلها تطبيق البريد إذا اخترت ذلك؛ لا يُرسل شيء تلقائيًا. إذا لم تستخدم تطبيق بريد، يمكنك تحديد النص أدناه ونسخه." },
  openEmail: { en: "Open email draft", ar: "افتح مسودة البريد" },
  copy: { en: "Copy brief", ar: "انسخ الملخص" },
  copied: { en: "Brief copied. It has not been sent.", ar: "نُسخ الملخص. لم يتم إرساله." },
  copyFailure: { en: "Could not copy automatically. Select and copy the preview text above; no email app is required.", ar: "تعذر النسخ تلقائيًا. حدّد نص المعاينة أعلاه وانسخه يدويًا؛ لا تحتاج إلى تطبيق بريد." },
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

const initialBrief: ProjectBriefInput = {
  name: "",
  email: "",
  projectType: "",
  budget: "",
  timeframe: "",
  description: "",
};

const fieldIds: Record<BriefField, string> = {
  name: "project-brief-name",
  email: "project-brief-email",
  projectType: "project-brief-type",
  budget: "project-brief-budget",
  timeframe: "project-brief-timeframe",
  description: "project-brief-description",
};
const fieldOrder: BriefField[] = ["name", "email", "projectType", "budget", "timeframe", "description"];

export function ProjectBrief() {
  const { pick, lang } = useI18n();
  const [brief, setBrief] = useState<ProjectBriefInput>(initialBrief);
  const [errors, setErrors] = useState<Partial<Record<BriefField, BriefValidationError>>>({});
  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState<GeneratedBriefMessage | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const fieldRefs = useRef<Record<BriefField, HTMLElement | null>>({
    name: null,
    email: null,
    projectType: null,
    budget: null,
    timeframe: null,
    description: null,
  });

  const setField = <Field extends BriefField>(field: Field, value: ProjectBriefInput[Field]) => {
    setBrief((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setPreview(null);
    setStatus("");
    setCopyFailed(false);
  };

  const errorMessage = (field: BriefField) => {
    const error = errors[field];
    return error ? pick(validationLabels[error]) : "";
  };
  const describedBy = (field: BriefField, hintId: string) =>
    errors[field] ? `${hintId} ${fieldIds[field]}-error` : hintId;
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
      setStatus(pick(labels.errorsPresent));
      const firstInvalid = fieldOrder.find((field) => result.errors[field]);
      if (firstInvalid) fieldRefs.current[firstInvalid]?.focus();
      return;
    }
    setPreview(generateBriefMessage(brief, lang));
    setStatus(pick(labels.previewReady));
  };

  const copyPreview = async () => {
    if (!preview) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(`${preview.subject}\n\n${preview.body}`);
      setCopyFailed(false);
      setStatus(pick(labels.copied));
    } catch {
      setCopyFailed(true);
      setStatus(pick(labels.copyFailure));
    }
  };

  return (
    <div className="project-brief">
      <header className="project-brief__header">
        <p className="project-brief__eyebrow">{pick(labels.eyebrow)}</p>
        <h3 className="project-brief__title">{pick(labels.heading)}</h3>
        <p className="project-brief__intro">{pick(labels.intro)}</p>
      </header>

      <form noValidate onSubmit={handleSubmit}>
        <p className="project-brief__required-note">{pick(labels.requiredNote)}</p>
        <div className="project-brief__fields">
          <div className="project-brief__field">
            <label className="project-brief__label" htmlFor={fieldIds.name}>{pick(labels.name)}</label>
            <input
              autoComplete="name"
              className="project-brief__control"
              id={fieldIds.name}
              maxLength={100}
              name="name"
              ref={(node) => { fieldRefs.current.name = node; }}
              aria-describedby={describedBy("name", `${fieldIds.name}-hint`)}
              aria-invalid={Boolean(errors.name)}
              value={brief.name}
              onChange={(event) => setField("name", event.currentTarget.value)}
            />
            <span className="project-brief__hint" id={`${fieldIds.name}-hint`}>{pick(labels.nameHint)}</span>
            {errorElement("name")}
          </div>

          <div className="project-brief__field">
            <label className="project-brief__label" htmlFor={fieldIds.email}>{pick(labels.email)}</label>
            <input
              autoComplete="email"
              className="project-brief__control"
              dir="ltr"
              id={fieldIds.email}
              maxLength={254}
              name="email"
              ref={(node) => { fieldRefs.current.email = node; }}
              type="email"
              aria-describedby={describedBy("email", `${fieldIds.email}-hint`)}
              aria-invalid={Boolean(errors.email)}
              value={brief.email}
              onChange={(event) => setField("email", event.currentTarget.value)}
            />
            <span className="project-brief__hint" id={`${fieldIds.email}-hint`}>{pick(labels.emailHint)}</span>
            {errorElement("email")}
          </div>

          <div className="project-brief__field">
            <label className="project-brief__label" htmlFor={fieldIds.projectType}>
              {pick(labels.projectType)} <span className="project-brief__required-mark" aria-hidden="true">*</span>
            </label>
            <select
              className="project-brief__control"
              id={fieldIds.projectType}
              name="projectType"
              required
              ref={(node) => { fieldRefs.current.projectType = node; }}
              aria-describedby={describedBy("projectType", `${fieldIds.projectType}-hint`)}
              aria-invalid={Boolean(errors.projectType)}
              value={brief.projectType}
              onChange={(event) => setField("projectType", event.currentTarget.value as ProjectType | "")}
            >
              <option value="">{pick(labels.chooseType)}</option>
              {PROJECT_TYPES.map((type) => (
                <option key={type} value={type}>{pick(labels.typeNames[type])}</option>
              ))}
            </select>
            <span className="project-brief__hint" id={`${fieldIds.projectType}-hint`}>{pick(labels.projectType)}</span>
            {errorElement("projectType")}
          </div>

          <div className="project-brief__field">
            <label className="project-brief__label" htmlFor={fieldIds.budget}>{pick(labels.budget)}</label>
            <input
              className="project-brief__control"
              id={fieldIds.budget}
              maxLength={100}
              name="budget"
              ref={(node) => { fieldRefs.current.budget = node; }}
              aria-describedby={describedBy("budget", `${fieldIds.budget}-hint`)}
              aria-invalid={Boolean(errors.budget)}
              value={brief.budget}
              onChange={(event) => setField("budget", event.currentTarget.value)}
            />
            <span className="project-brief__hint" id={`${fieldIds.budget}-hint`}>{pick(labels.budgetHint)}</span>
            {errorElement("budget")}
          </div>

          <div className="project-brief__field">
            <label className="project-brief__label" htmlFor={fieldIds.timeframe}>{pick(labels.timeframe)}</label>
            <input
              className="project-brief__control"
              id={fieldIds.timeframe}
              maxLength={100}
              name="timeframe"
              ref={(node) => { fieldRefs.current.timeframe = node; }}
              aria-describedby={describedBy("timeframe", `${fieldIds.timeframe}-hint`)}
              aria-invalid={Boolean(errors.timeframe)}
              value={brief.timeframe}
              onChange={(event) => setField("timeframe", event.currentTarget.value)}
            />
            <span className="project-brief__hint" id={`${fieldIds.timeframe}-hint`}>{pick(labels.timeframeHint)}</span>
            {errorElement("timeframe")}
          </div>

          <div className="project-brief__field project-brief__field--wide">
            <label className="project-brief__label" htmlFor={fieldIds.description}>
              {pick(labels.description)} <span className="project-brief__required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              className="project-brief__control project-brief__control--textarea"
              dir="auto"
              id={fieldIds.description}
              maxLength={2000}
              minLength={20}
              name="description"
              required
              ref={(node) => { fieldRefs.current.description = node; }}
              aria-describedby={describedBy("description", `${fieldIds.description}-hint`)}
              aria-invalid={Boolean(errors.description)}
              value={brief.description}
              onChange={(event) => setField("description", event.currentTarget.value)}
            />
            <span className="project-brief__hint" id={`${fieldIds.description}-hint`}>{pick(labels.descriptionHint)}</span>
            <span className="project-brief__count" aria-live="off">
              {pick(labels.descriptionCount).replace("{count}", String(brief.description.length))}
            </span>
            {errorElement("description")}
          </div>
        </div>
        <div className="project-brief__form-actions">
          <button className="project-brief__button" type="submit">{pick(labels.submit)}</button>
        </div>
      </form>

      <p className="project-brief__status" role="status" aria-live="polite" aria-atomic="true">{status}</p>

      {preview && (
        <section className="project-brief__preview" aria-labelledby="project-brief-preview-title">
          <h4 className="project-brief__preview-title" id="project-brief-preview-title">{pick(labels.previewTitle)}</h4>
          <p className="project-brief__preview-note">{pick(labels.previewNote)}</p>
          <pre className="project-brief__text" dir="auto">{`${preview.subject}\n\n${preview.body}`}</pre>
          <div className="project-brief__preview-actions">
            <a className="project-brief__link" href={preview.mailto}>{pick(labels.openEmail)}</a>
            <button className="project-brief__button" type="button" onClick={copyPreview}>{pick(labels.copy)}</button>
          </div>
          {copyFailed && <p className="project-brief__copy-failure">{pick(labels.copyFailure)}</p>}
        </section>
      )}
    </div>
  );
}
