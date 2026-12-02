import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSourceServer } from "./source-server.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { server, close } = await createSourceServer({ configFile: false, root, appType: "custom", logLevel: "error", server: { middlewareMode: true, watch: null } });

const makeResponse = (status, body, ok = status >= 200 && status < 300) => ({
  ok,
  status,
  text: async () => typeof body === "string" ? body : JSON.stringify(body),
});
const configured = {
  provider: "web3forms",
  accessKey: "123e4567-e89b-12d3-a456-426614174000",
  captcha: { provider: "hcaptcha", sitekey: "50b2fe65-b00b-4b9e-ad62-3ba471098be2" },
};
const fields = { name: "Visitor", email: "visitor@example.com" };
const preview = { subject: "Project brief", body: "A non-sensitive project description." };

try {
  const transport = await server.ssrLoadModule("/src/lib/contact-transport.ts");
  const captcha = await server.ssrLoadModule("/src/lib/contact-captcha.ts");
  const brief = await server.ssrLoadModule("/src/lib/brief.ts");

  assert.equal(brief.validateBrief({ name: "", email: "", projectType: "web", budget: "", timeframe: "", description: "A valid description with enough detail." }).valid, true);
  assert.equal(brief.validateBrief({ name: "", email: "bad", projectType: "", budget: "", timeframe: "", description: "short" }).valid, false);
  assert.equal(brief.validateBrief({ name: "x".repeat(101), email: "", projectType: "web", budget: "", timeframe: "", description: "A valid description with enough detail." }).errors.name, "nameTooLong");

  assert.equal(transport.parseContactConfig({ ...configured, accessKey: "" }).accessKey, "");
  assert.throws(() => transport.parseContactConfig({ ...configured, provider: "other" }));
  assert.throws(() => transport.parseContactConfig({ ...configured, accessKey: "placeholder" }));
  assert.throws(() => transport.parseContactConfig({ ...configured, captcha: { provider: "hcaptcha", sitekey: "wrong" } }));

  const payload = transport.buildContactPayload(fields, preview, configured, "token");
  assert.equal(payload.access_key, configured.accessKey);
  assert.equal(payload["h-captcha-response"], "token");
  assert.equal(payload.botcheck, false);
  assert.equal(payload.from_name, "Walid Sayed Portfolio");
  assert.equal("cc" in payload, false);
  assert.equal("autorespond" in payload, false);

  assert.deepEqual(await transport.sendContactMessage({ config: null, fields, preview, consentAccepted: true, captchaToken: "token" }), { ok: false, reason: "missing-config" });
  assert.deepEqual(await transport.sendContactMessage({ config: { ...configured, accessKey: "" }, fields, preview, consentAccepted: true, captchaToken: "token" }), { ok: false, reason: "setup" });
  assert.deepEqual(await transport.sendContactMessage({ config: configured, fields, preview, consentAccepted: false, captchaToken: "token" }), { ok: false, reason: "consent-required" });
  assert.deepEqual(await transport.sendContactMessage({ config: configured, fields, preview, consentAccepted: true, captchaToken: "" }), { ok: false, reason: "captcha-required" });

  const cancelled = new AbortController();
  cancelled.abort();
  assert.equal((await transport.sendContactMessage({ config: configured, fields, preview, consentAccepted: true, captchaToken: "token", signal: cancelled.signal, fetchImpl: async () => { assert.fail("must not send an already-cancelled request"); } })).reason, "network");

  let request;
  const accepted = await transport.sendContactMessage({
    config: configured, fields, preview, consentAccepted: true, captchaToken: "token",
    fetchImpl: async (url, init) => { request = { url, init }; return makeResponse(200, { success: true, message: "ok" }); },
  });
  assert.deepEqual(accepted, { ok: true, kind: "accepted" });
  assert.equal(request.url, transport.WEB3FORMS_ENDPOINT);
  const sent = JSON.parse(request.init.body);
  assert.equal(sent.access_key, configured.accessKey);
  assert.equal(sent["h-captcha-response"], "token");
  assert.equal("cc" in sent, false);
  assert.equal("autorespond" in sent, false);

  for (const [status, body, reason] of [
    [200, { success: false }, "unknown"],
    [429, { success: false, message: "too many" }, "rate-limit"],
    [400, { success: false, message: "invalid request" }, "bad-request"],
    [403, { success: false, message: "access key not activated" }, "setup"],
    [400, { success: false, message: "hCaptcha required" }, "captcha"],
    [500, "<html>service unavailable</html>", "unknown"],
    [200, "<html>not JSON</html>", "unknown"],
  ]) {
    const result = await transport.sendContactMessage({ config: configured, fields, preview, consentAccepted: true, captchaToken: "token", fetchImpl: async () => makeResponse(status, body) });
    assert.equal(result.ok, false);
    assert.equal(result.reason, reason, `${status} should classify as ${reason}`);
  }
  assert.equal((await transport.sendContactMessage({ config: configured, fields, preview, consentAccepted: true, captchaToken: "token", fetchImpl: async () => { throw new Error("offline"); } })).reason, "network");
  assert.equal((await transport.sendContactMessage({ config: configured, fields, preview, consentAccepted: true, captchaToken: "token", timeoutMs: 5, fetchImpl: (_url, init) => new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(new Error("aborted")))) })).reason, "timeout");

  const storage = new Map();
  const storageMock = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) };
  transport.markContactAccepted(storageMock, 1000);
  assert.equal(storage.size, 1);
  assert.equal(storage.has(transport.CONTACT_COOLDOWN_KEY), true);
  assert.equal(storage.get(transport.CONTACT_COOLDOWN_KEY), "1000");
  assert.equal(transport.cooldownRemaining(transport.readContactCooldown(storageMock), 1000), transport.CONTACT_COOLDOWN_MS);
  assert.equal(transport.cooldownRemaining(transport.readContactCooldown(storageMock), 31_000), 0);
  assert.equal(transport.briefIdentity({ email: "secret@example.com", name: "Secret" }).includes("secret@example.com"), true);
  assert.equal([...storage.values()].some((value) => value.includes?.("secret@example.com")), false, "storage must not contain PII");

  let rendered;
  const api = {
    render: (_container, options) => { rendered = options; return "widget-1"; },
    reset: () => {},
    remove: () => {},
  };
  const fakeWindow = { hcaptcha: api };
  const fakeDocument = { getElementById: () => null, createElement: () => { throw new Error("script should not load when API exists"); }, head: { appendChild: () => {} } };
  const mounted = await captcha.mountHCaptcha({}, { sitekey: configured.captcha.sitekey, onToken: () => {}, onExpired: () => {}, onError: () => {} }, fakeWindow, fakeDocument);
  assert.equal(mounted.widgetId, "widget-1");
  assert.equal(rendered.sitekey, configured.captcha.sitekey);
  captcha.resetHCaptcha(api, mounted.widgetId);
  captcha.removeHCaptcha(api, mounted.widgetId);

  captcha.clearHCaptchaForTest();
  let attempts = 0;
  let removed = 0;
  const failureDocument = {
    getElementById: () => null,
    createElement: () => ({ remove: () => { removed++; } }),
    head: { appendChild: (script) => { attempts++; queueMicrotask(() => script.onerror?.()); } },
  };
  await assert.rejects(captcha.loadHCaptcha({}, failureDocument, 100));
  await assert.rejects(captcha.loadHCaptcha({}, failureDocument, 100));
  assert.equal(attempts, 2, "a new explicit attempt can load a fresh script");
  assert.equal(removed, 2, "failed script tags do not block manual retry");

  console.log("Contact transport/captcha checks passed: validation, strict acceptance, failure classes, timeout, cooldown privacy, payload, and injected hCaptcha lifecycle.");
} finally {
  await close();
}
