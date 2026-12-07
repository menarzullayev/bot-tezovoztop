import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    // The platform resolves modules by bare name; mirror that and fake its SDK.
    alias: [
      { find: /^sdk\/db$/, replacement: here("./test/fakes/sdk-db.ts") },
      { find: /^sdk$/, replacement: here("./test/fakes/sdk.ts") },
      { find: /^schema$/, replacement: here("./schema.js") },
      { find: /^lib\/(.*)$/, replacement: here("./lib/") + "$1.js" },
    ],
  },
  test: {
    include: ["test/**/*.test.ts"],
    coverage: { include: ["schema.js", "lib/**/*.js", "handlers/**/*.js", "scripts/**/*.js"] },
  },
});
