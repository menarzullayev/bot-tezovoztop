/** Write the generated modules (both gitignored). `scripts/build.js` runs this first. */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { compile, LOCALES, parseMessages } from "./fluent.ts";

const root = join(import.meta.dirname, "..");

const tables = Object.fromEntries(
  LOCALES.map((locale) => {
    const folder = join(root, "src", "i18n", "locales", locale);
    const source = readdirSync(folder)
      .filter((name) => name.endsWith(".ftl"))
      .sort()
      .map((name) => readFileSync(join(folder, name), "utf8"))
      .join("\n");
    return [locale, parseMessages(source, folder)];
  }),
) as Parameters<typeof compile>[0];

const src = join(root, "src");
writeFileSync(join(src, "i18n", "messages_generated.ts"), compile(tables));
// The platform has no environment variables, so the DSN is fixed at build time.
writeFileSync(
  join(src, "config_generated.ts"),
  `export const SENTRY_DSN: string = ${JSON.stringify(process.env.SENTRY_DSN ?? "")};\n`,
);
