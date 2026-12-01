import { EMAIL } from "../data/github";
import type { Lang } from "../i18n";

export const PROJECT_TYPES = ["web", "mobile", "game", "job", "other"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];
export type BriefProjectType = ProjectType | "";

export interface ProjectBriefInput {
  name: string;
  email: string;
  projectType: BriefProjectType;
  budget: string;
  timeframe: string;
  description: string;
}

export type BriefField = keyof ProjectBriefInput;
export type BriefValidationError =
  | "nameTooLong"
  | "emailTooLong"
  | "emailInvalid"
  | "projectTypeRequired"
  | "projectTypeInvalid"
  | "budgetTooLong"
  | "timeframeTooLong"
  | "descriptionRequired"
  | "descriptionTooShort"
  | "descriptionTooLong";

export interface BriefValidationResult {
  valid: boolean;
  errors: Partial<Record<BriefField, BriefValidationError>>;
}

export interface GeneratedBriefMessage {
  subject: string;
  body: string;
  mailto: string;
}

const isProjectType = (value: string): value is ProjectType =>
  (PROJECT_TYPES as readonly string[]).includes(value);

/** Validate all user-entered fields without storing or mutating the input. */
export function validateBrief(input: ProjectBriefInput): BriefValidationResult {
  const errors: BriefValidationResult["errors"] = {};

  if (input.name.length > 100) errors.name = "nameTooLong";

  const email = input.email.trim();
  if (input.email.length > 254) errors.email = "emailTooLong";
  else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "emailInvalid";

  if (!input.projectType) errors.projectType = "projectTypeRequired";
  else if (!isProjectType(input.projectType)) errors.projectType = "projectTypeInvalid";

  if (input.budget.length > 100) errors.budget = "budgetTooLong";
  if (input.timeframe.length > 100) errors.timeframe = "timeframeTooLong";

  const descriptionLength = input.description.trim().length;
  if (!descriptionLength) errors.description = "descriptionRequired";
  else if (input.description.length > 2000) errors.description = "descriptionTooLong";
  else if (descriptionLength < 20) errors.description = "descriptionTooShort";

  return { valid: Object.keys(errors).length === 0, errors };
}

const labels: Record<Lang, Record<"subject" | "name" | "email" | "projectType" | "budget" | "timeframe" | "description", string>> = {
  en: {
    subject: "Project brief from Walid Sayed's portfolio",
    name: "Name",
    email: "Reply email",
    projectType: "Project type",
    budget: "Budget and currency",
    timeframe: "Timeframe",
    description: "Description",
  },
  ar: {
    subject: "ملخص مشروع من معرض أعمال وليد سيد",
    name: "الاسم",
    email: "بريد الرد",
    projectType: "نوع المشروع",
    budget: "الميزانية والعملة",
    timeframe: "الإطار الزمني",
    description: "الوصف",
  },
};

const projectTypeNames: Record<Lang, Record<ProjectType, string>> = {
  en: { web: "Web", mobile: "Mobile", game: "Game", job: "Job opportunity", other: "Other" },
  ar: { web: "ويب", mobile: "موبايل", game: "لعبة", job: "فرصة عمل", other: "أخرى" },
};

const singleLine = (value: string) => value.trim().replace(/[\r\n\t]+/g, " ");

/** Strip header controls before URI encoding so user data can never inject mail headers. */
export function buildBriefMailto(subject: string, body: string): string {
  const safeSubject = subject.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  return `mailto:${EMAIL}?subject=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(body)}`;
}

/** Build a localized subject/body and explicit, percent-encoded email-app draft URL. */
export function generateBriefMessage(input: ProjectBriefInput, lang: Lang): GeneratedBriefMessage {
  const copy = labels[lang];
  const projectType = isProjectType(input.projectType) ? projectTypeNames[lang][input.projectType] : "";
  const lines = [
    `${copy.projectType}: ${projectType}`,
    ...(input.name.trim() ? [`${copy.name}: ${singleLine(input.name)}`] : []),
    ...(input.email.trim() ? [`${copy.email}: ${singleLine(input.email)}`] : []),
    ...(input.budget.trim() ? [`${copy.budget}: ${singleLine(input.budget)}`] : []),
    ...(input.timeframe.trim() ? [`${copy.timeframe}: ${singleLine(input.timeframe)}`] : []),
    "",
    `${copy.description}:`,
    input.description.trim(),
  ];
  const subject = copy.subject.replace(/[\r\n\u0000-\u001f\u007f]/g, " ").trim();
  const body = lines.join("\n");
  return { subject, body, mailto: buildBriefMailto(subject, body) };
}
