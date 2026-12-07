// Builds the layout `tgcloud` uploads from src/: schema.js, handlers/*.js and lib/**/*.js.
// All three are generated, gitignored and recreated from scratch, so no stale module is ever pushed.
import { execFileSync } from "node:child_process";
import { renameSync, rmdirSync, rmSync } from "node:fs";

for (const path of ["dist", "lib", "handlers", "schema.js"]) {
  rmSync(path, { recursive: true, force: true });
}
execFileSync(process.execPath, ["scripts/generate.ts"], { stdio: "inherit" });
execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "tsconfig.build.json"], {
  stdio: "inherit",
});
renameSync("dist/schema.js", "schema.js");
renameSync("dist/runtime/handlers", "handlers");
// Fails if anything else appears under src/runtime, instead of silently dropping it.
rmdirSync("dist/runtime");
renameSync("dist", "lib");
