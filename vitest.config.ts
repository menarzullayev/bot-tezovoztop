import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// The platform resolves modules by bare name; mirror that and fake its SDK.
const aliases = (schema: string, lib: string, handlers: string, ext: string) => [
  { find: /^sdk\/db$/, replacement: here("./test/fakes/sdk-db.ts") },
  { find: /^sdk$/, replacement: here("./test/fakes/sdk.ts") },
  { find: /^schema$/, replacement: here(schema) },
  { find: /^lib\/(.*)$/, replacement: here(lib) + "$1" + ext },
  { find: /^handlers\/(.*)$/, replacement: here(handlers) + "$1" + ext },
];

export default defineConfig({
  test: {
    // The same tests run against the sources and against the built files that get deployed.
    projects: [
      {
        resolve: { alias: aliases("./src/schema.ts", "./src/", "./src/runtime/handlers/", ".ts") },
        test: { name: "src", include: ["test/*.test.ts"] },
      },
      {
        resolve: { alias: aliases("./schema.js", "./lib/", "./handlers/", ".js") },
        test: { name: "built", include: ["test/*.test.ts", "test/built/*.test.ts"] },
      },
    ],
    coverage: { include: ["src/**/*.ts", "scripts/fluent.ts", "scripts/heartbeat.ts"] },
  },
});
