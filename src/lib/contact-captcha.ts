export const HCAPTCHA_SCRIPT_SRC = "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off";
export const HCAPTCHA_SCRIPT_ID = "walidfolio-hcaptcha-script";

export interface HCaptchaApi {
  render: (container: HTMLElement, options: {
    sitekey: string;
    callback: (token: string) => void;
    "expired-callback": () => void;
    "error-callback": () => void;
  }) => string | number;
  reset: (widgetId?: string | number) => void;
  remove?: (widgetId: string | number) => void;
}

export interface HCaptchaWindow {
  hcaptcha?: HCaptchaApi;
}

export interface CaptchaDocument {
  getElementById: (id: string) => HTMLElement | null;
  createElement: (tagName: string) => HTMLScriptElement;
  head: { appendChild: (node: HTMLScriptElement) => unknown };
}

let scriptPromise: Promise<HCaptchaApi> | null = null;

function getApi(windowRef: HCaptchaWindow): HCaptchaApi | null {
  return windowRef.hcaptcha ?? null;
}

/** Load the provider script only after the caller has obtained explicit consent. */
export function loadHCaptcha(
  windowRef: HCaptchaWindow = window as unknown as HCaptchaWindow,
  documentRef: CaptchaDocument = document,
  timeoutMs = 10_000,
): Promise<HCaptchaApi> {
  const existing = getApi(windowRef);
  if (existing) return Promise.resolve(existing);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<HCaptchaApi>((resolve, reject) => {
    const current = documentRef.getElementById(HCAPTCHA_SCRIPT_ID) as HTMLScriptElement | null;
    const script = current ?? documentRef.createElement("script");
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      const api = getApi(windowRef);
      if (error || !api) {
        script.remove?.();
        reject(error ?? new Error("hCaptcha API unavailable"));
      }
      else resolve(api);
    };
    const timer = setTimeout(() => finish(new Error("hCaptcha script timed out")), timeoutMs);
    script.id = HCAPTCHA_SCRIPT_ID;
    script.src = HCAPTCHA_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => finish();
    script.onerror = () => finish(new Error("hCaptcha script failed to load"));
    if (!current) documentRef.head.appendChild(script);
  }).catch((error) => {
    scriptPromise = null;
    throw error;
  });
  return scriptPromise;
}

export interface CaptchaMountOptions {
  sitekey: string;
  onToken: (token: string) => void;
  onExpired: () => void;
  onError: () => void;
}

export async function mountHCaptcha(
  container: HTMLElement,
  options: CaptchaMountOptions,
  windowRef: HCaptchaWindow = window as unknown as HCaptchaWindow,
  documentRef: CaptchaDocument = document,
): Promise<{ api: HCaptchaApi; widgetId: string | number }> {
  const api = await loadHCaptcha(windowRef, documentRef);
  const widgetId = api.render(container, {
    sitekey: options.sitekey,
    callback: options.onToken,
    "expired-callback": options.onExpired,
    "error-callback": options.onError,
  });
  return { api, widgetId };
}

export function resetHCaptcha(api: HCaptchaApi | null | undefined, widgetId: string | number | null | undefined): void {
  if (!api || widgetId === null || widgetId === undefined) return;
  try {
    api.reset(widgetId);
  } catch {
    /* A provider teardown race must not interrupt the form fallback. */
  }
}

export function removeHCaptcha(api: HCaptchaApi | null | undefined, widgetId: string | number | null | undefined): void {
  if (!api || widgetId === null || widgetId === undefined) return;
  try {
    api.remove?.(widgetId);
  } catch {
    /* A provider teardown race must not interrupt the form fallback. */
  }
}

export function clearHCaptchaForTest(): void {
  scriptPromise = null;
}
