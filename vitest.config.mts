import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vitest/config";

// Windows workaround. VS Code opens workspaces as `c:\...`, so a terminal
// there starts with a lowercase drive letter. Vitest's workers then load
// vitest from `file:///c:/...` while test files resolve `import "vitest"` to
// the canonical `file:///C:/...`. Node's ESM cache is keyed by URL, so that's
// two copies of vitest, and every `describe` throws "Cannot read properties
// of undefined (reading 'config')". Pinning the import to the cwd-cased path
// gives the tests the same copy the worker set up. Does nothing elsewhere.
function sameCaseVitestAlias() {
  const cwd = process.cwd();
  if (process.platform !== "win32" || !/^[a-z]:/.test(cwd)) return [];
  const entry = path.join(cwd, "node_modules/vitest/dist/index.js");
  return existsSync(entry) ? [{ find: /^vitest$/, replacement: entry }] : [];
}

export default defineConfig({
  resolve: {
    alias: [
      ...sameCaseVitestAlias(),
      { find: "@", replacement: path.resolve(import.meta.dirname) },
    ],
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
