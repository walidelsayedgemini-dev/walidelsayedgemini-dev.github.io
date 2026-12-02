import { asset } from "./util";

export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
export const HCAPTCHA_SITEKEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
export const CONTACT_CONFIG_PATH = asset("contact-config.json");
export const CONTACT_COOLDOWN_KEY = "walidfolio.contact.acceptedAt";
export const CONTACT_COOLDOWN_MS = 30_000;
export const CONTACT_TIMEOUT_MS = 20_000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type JsonRecord = Record<string, unknown>;
export type ContactFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
export type ContactStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface ContactConfig {
  provider: "web3forms";
  accessKey: string;
  captcha: {
    provider: "hcaptcha";
    sitekey: typeof HCAPTCHA_SITEKEY;
  };
}

export interface ContactPreview {
  subject: string;
  body: string;
}

export interface ContactFields {
  name: string;
  email: string;
}

export interface ContactPayload {
  access_key: string;
  name?: string;
  email?: string;
  message: string;
  subject: string;
  from_name: "Walid Sayed Portfolio";
  botcheck: false;
  "h-captcha-response": string;
}

export type ContactFailureReason =
  | "missing-config"
  | "setup"
  | "consent-required"
  | "captcha-required"
  | "captcha"
  | "bad-request"
  | "forbidden"
  | "rate-limit"
  | "network"
  | "timeout"
  | "unknown";

export type ContactSendResult =
  | { ok: true; kind: "accepted" }
  | { ok: false; reason: ContactFailureReason; status?: number; detail?: string };

const defaultFetch: ContactFetch = (input, init) => {
  if (typeof globalThis.fetch !== "function") return Promise.reject(new Error("fetch unavailable"));
  return globalThis.fetch(input, init);
};

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidAccessKey(value: unknown): value is string {
  return value === "" || (typeof value === "string" && UUID.test(value));
}

/** Validate only the fixed public provider contract; endpoints are never accepted from JSON. */
export function parseContactConfig(value: unknown): ContactConfig {
  if (!isRecord(value) || value.provider !== "web3forms" || !isValidAccessKey(value.accessKey)) {
    throw new Error("Invalid contact configuration");
  }
  const captcha = value.captcha;
  if (!isRecord(captcha) || captcha.provider !== "hcaptcha" || captcha.sitekey !== HCAPTCHA_SITEKEY) {
    throw new Error("Invalid captcha configuration");
  }
  return {
    provider: "web3forms",
    accessKey: value.accessKey,
    captcha: { provider: "hcaptcha", sitekey: HCAPTCHA_SITEKEY },
  };
}

export function isContactConfigured(config: ContactConfig | null | undefined): config is ContactConfig & { accessKey: string } {
  return Boolean(config?.accessKey && UUID.test(config.accessKey));
}

/** Fetch configuration only when the caller has an explicit preview/send intent. */
export async function loadContactConfig(fetchImpl: ContactFetch = defaultFetch): Promise<ContactConfig> {
  let response: Response;
  try {
    response = await fetchImpl(CONTACT_CONFIG_PATH, { headers: { Accept: "application/json" }, cache: "no-store" });
  } catch (error) {
    throw new Error("Contact configuration could not be loaded", { cause: error });
  }
  if (response.ok !== true) throw new Error(`Contact configuration returned HTTP ${response.status}`);
  let data: unknown;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error("Contact configuration was not JSON", { cause: error });
  }
  return parseContactConfig(data);
}

export function buildContactPayload(
  fields: ContactFields,
  preview: ContactPreview,
  config: ContactConfig,
  captchaToken: string,
): ContactPayload {
  const payload: ContactPayload = {
    access_key: config.accessKey,
    message: preview.body,
    subject: preview.subject,
    from_name: "Walid Sayed Portfolio",
    botcheck: false,
    "h-captcha-response": captchaToken,
  };
  if (fields.name.trim()) payload.name = fields.name.trim();
  if (fields.email.trim()) payload.email = fields.email.trim();
  return payload;
}

function textFromJson(value: unknown): string {
  if (!isRecord(value)) return "";
  return [value.message, value.error, value.detail, value.code].filter((part): part is string => typeof part === "string").join(" ");
}

function mentionsCaptcha(value: unknown): boolean {
  return /captcha|hcaptcha|human verification|bot/i.test(textFromJson(value));
}

function mentionsSetup(value: unknown): boolean {
  return /access.?key|activate|activation|configuration|configured|recipient|destination/i.test(textFromJson(value));
}

async function readResponse(response: Response): Promise<{ data: unknown; text: string; json: boolean }> {
  try {
    const text = typeof response.text === "function" ? await response.text() : "";
    if (!text.trim()) return { data: null, text: "", json: false };
    try {
      return { data: JSON.parse(text) as unknown, text, json: true };
    } catch {
      return { data: null, text, json: false };
    }
  } catch {
    return { data: null, text: "", json: false };
  }
}

function classifyFailure(status: number, data: unknown, text: string, parsedJson: boolean): ContactSendResult {
  if (status === 429) return { ok: false, reason: "rate-limit", status };
  if (status === 400) {
    return { ok: false, reason: mentionsCaptcha(data) || /captcha|hcaptcha/i.test(text) ? "captcha" : "bad-request", status, detail: text || undefined };
  }
  if (status === 403) {
    const reason = mentionsCaptcha(data) || /captcha|hcaptcha/i.test(text) ? "captcha" : mentionsSetup(data) ? "setup" : "forbidden";
    return { ok: false, reason, status, detail: text || undefined };
  }
  if (mentionsCaptcha(data) || /captcha|hcaptcha/i.test(text)) return { ok: false, reason: "captcha", status, detail: text || undefined };
  if (mentionsSetup(data)) return { ok: false, reason: "setup", status, detail: text || undefined };
  if (!parsedJson || !isRecord(data)) return { ok: false, reason: "unknown", status, detail: text || undefined };
  return { ok: false, reason: "unknown", status, detail: text || undefined };
}

export interface SendContactMessageOptions {
  config: ContactConfig | null | undefined;
  fields: ContactFields;
  preview: ContactPreview;
  consentAccepted: boolean;
  captchaToken: string;
  fetchImpl?: ContactFetch;
  signal?: AbortSignal;
  timeoutMs?: number;
}

/**
 * POST only the documented Web3Forms JSON fields. A send is accepted only when
 * both the HTTP response and the parsed JSON success flag are strictly positive.
 */
export async function sendContactMessage(options: SendContactMessageOptions): Promise<ContactSendResult> {
  const { config, fields, preview, consentAccepted, captchaToken } = options;
  if (!config) return { ok: false, reason: "missing-config" };
  if (!isContactConfigured(config)) return { ok: false, reason: "setup" };
  if (!consentAccepted) return { ok: false, reason: "consent-required" };
  if (!captchaToken.trim()) return { ok: false, reason: "captcha-required" };
  if (options.signal?.aborted) return { ok: false, reason: "network" };

  const controller = new AbortController();
  const signal = controller.signal;
  const externalSignal = options.signal;
  let timedOut = false;
  const timeout = Math.min(Math.max(options.timeoutMs ?? CONTACT_TIMEOUT_MS, 1), CONTACT_TIMEOUT_MS);
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeout);
  const abortExternal = () => controller.abort();
  externalSignal?.addEventListener("abort", abortExternal, { once: true });

  try {
    const response = await (options.fetchImpl ?? defaultFetch)(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(buildContactPayload(fields, preview, config, captchaToken.trim())),
      signal,
    });
    const result = await readResponse(response);
    if (timedOut) return { ok: false, reason: "timeout" };
    if (externalSignal?.aborted) return { ok: false, reason: "network" };
    if (response.ok !== true) return classifyFailure(response.status, result.data, result.text, result.json);
    if (result.json && isRecord(result.data) && result.data.success === true) return { ok: true, kind: "accepted" };
    if (mentionsCaptcha(result.data) || /captcha|hcaptcha/i.test(result.text)) return { ok: false, reason: "captcha", status: response.status, detail: result.text || undefined };
    return { ok: false, reason: "unknown", status: response.status, detail: result.text || undefined };
  } catch (error) {
    if (timedOut) return { ok: false, reason: "timeout" };
    if (externalSignal?.aborted) return { ok: false, reason: "network" };
    return { ok: false, reason: "network", detail: error instanceof Error ? error.message : undefined };
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", abortExternal);
  }
}

export function briefIdentity(fields: object): string {
  const values = fields as Record<string, string>;
  return Object.keys(values).sort().map((key) => `${key}=${values[key]}`).join("\u001f");
}

export function cooldownRemaining(lastAcceptedAt: number | null, now = Date.now()): number {
  if (!Number.isFinite(lastAcceptedAt)) return 0;
  return Math.max(0, CONTACT_COOLDOWN_MS - (now - Number(lastAcceptedAt)));
}

export function readContactCooldown(storage: ContactStorage | null | undefined): number | null {
  try {
    const raw = storage?.getItem(CONTACT_COOLDOWN_KEY);
    if (!raw || !/^\d+$/.test(raw)) return null;
    const value = Number(raw);
    return Number.isSafeInteger(value) ? value : null;
  } catch {
    return null;
  }
}

export function browserContactStorage(): ContactStorage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Stores only a timestamp; message fields and email addresses never enter sessionStorage. */
export function markContactAccepted(storage: ContactStorage | null | undefined, at = Date.now()): void {
  try {
    storage?.setItem(CONTACT_COOLDOWN_KEY, String(Math.floor(at)));
  } catch {
    /* Private browsing or disabled storage should not break the send result. */
  }
}
