import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Checks the generated site in `out/`, so it needs `npm run build` first.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: { include: ["seo/**/*.test.ts"] },
});
