import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "vite";

/** Auxiliary SSR consumers must not share the live preview's dependency cache. */
export async function createSourceServer(options) {
  const cacheDir = await mkdtemp(join(tmpdir(), "walidfolio-source-"));
  let server;
  try {
    server = await createServer({
      ...options,
      optimizeDeps: { ...options.optimizeDeps, noDiscovery: true, include: [] },
      cacheDir,
    });
  } catch (error) {
    await rm(cacheDir, { recursive: true, force: true });
    throw error;
  }
  return {
    server,
    async close() {
      try {
        await server.close();
      } finally {
        await rm(cacheDir, { recursive: true, force: true });
      }
    },
  };
}
