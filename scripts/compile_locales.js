// Compiles i18n/locales/*/*.ftl into lib/i18n/messages.js: the platform deploys only .js and has
// no npm packages, so @fluent/bundle cannot run there. Run `pnpm i18n` after editing a .ftl file.
// shortcut: plain text and { $variables } only; add @fluent/bundle (bundled into lib/) when a text
// needs plurals, terms or functions.
import { FluentParser } from "@fluent/syntax";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** @typedef {(string | { v: string })[]} Pattern */

/**
 * @param {string} source one .ftl file
 * @returns {Record<string, Pattern>}
 */
export function compile(source) {
  /** @type {Record<string, Pattern>} */
  const messages = {};
  for (const entry of new FluentParser({ withSpans: false }).parse(source).body) {
    if (entry.type.endsWith("Comment")) continue;
    if (entry.type !== "Message" || !entry.value || entry.attributes.length) {
      throw new Error(`unsupported Fluent entry: ${entry.type}`);
    }
    messages[entry.id.name] = entry.value.elements.map((element) => {
      if (element.type === "TextElement") return element.value;
      if (element.expression.type === "VariableReference") return { v: element.expression.id.name };
      throw new Error(`${entry.id.name}: unsupported placeable ${element.expression.type}`);
    });
  }
  return messages;
}

export function compileAll() {
  return Object.fromEntries(
    ["uz", "ru", "en"].map((locale) => {
      const dir = `i18n/locales/${locale}`;
      const files = readdirSync(dir).filter((name) => name.endsWith(".ftl"));
      const source = files.map((name) => readFileSync(`${dir}/${name}`, "utf8")).join("\n");
      return [locale, compile(source)];
    }),
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  writeFileSync(
    "lib/i18n/messages.js",
    `// Generated from i18n/locales by scripts/compile_locales.js. Do not edit.
/** @type {Record<string, Record<string, (string | { v: string })[]>>} */
export const MESSAGES = ${JSON.stringify(compileAll())};
`,
  );
}
