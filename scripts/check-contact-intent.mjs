import assert from "node:assert/strict";
import { createSourceServer } from "./source-server.mjs";

const { server, close } = await createSourceServer({ configFile: false, server: { middlewareMode: true }, appType: "custom" });
try {
  const {
    CONTACT_BRIEF_INTENT_EVENT,
    parseContactBriefIntent,
    parseContactBriefIntentEvent,
  } = await server.ssrLoadModule("/src/lib/contact-intent.ts");

  assert.deepEqual(parseContactBriefIntent({ search: "?brief=linkme&work=web&q=Alexandria", hash: "#contact" }), { key: "linkme", projectType: "web" });
  assert.deepEqual(parseContactBriefIntent({ search: "?work=games&q=thread&brief=lastthread", hash: "#contact" }), { key: "lastthread", projectType: "game" });
  assert.deepEqual(parseContactBriefIntent({ search: "?brief=firdaws", hash: "#contact" }), { key: "firdaws", projectType: "mobile" });
  assert.equal(parseContactBriefIntent({ search: "?brief=cheese", hash: "#contact" }), null);
  assert.equal(parseContactBriefIntent({ search: "?brief=linkme", hash: "#work" }), null);
  assert.equal(parseContactBriefIntent({ search: "?brief=linkme%20", hash: "#contact" }), null);
  for (const key of ["__proto__", "constructor", "toString"]) {
    assert.equal(parseContactBriefIntent({ search: `?brief=${key}`, hash: "#contact" }), null, `${key} must not be treated as an intent`);
  }

  const event = new CustomEvent(CONTACT_BRIEF_INTENT_EVENT, { detail: { key: "firdaws" } });
  assert.deepEqual(parseContactBriefIntentEvent(event), { key: "firdaws", projectType: "mobile" });
  assert.equal(parseContactBriefIntentEvent(new CustomEvent(CONTACT_BRIEF_INTENT_EVENT, { detail: { key: "unknown" } })), null);
  console.log("contact intent checks passed");
} finally {
  await close();
}
