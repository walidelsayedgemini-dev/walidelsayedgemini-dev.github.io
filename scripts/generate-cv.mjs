import { createSourceServer } from "./source-server.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const { server, close } = await createSourceServer({ configFile: false, root, appType: "custom", logLevel: "error", server: { middlewareMode: true, watch: null } });
try {
  const { generateCvHtml } = await server.ssrLoadModule("/scripts/gen_cv.ts");
  generateCvHtml();
} finally { await close(); }
