// Foydalanuvchi tili bo'yicha matn: standart `uz`, keyin `ru` va `en`.
import { MESSAGES } from "lib/i18n/messages";

/** @typedef {(key: string, variables?: Record<string, string | number>) => string} Translate */

/**
 * @param {string | undefined} [languageCode] Telegram `language_code`
 * @returns {Translate}
 */
export function translator(languageCode) {
  const code = languageCode?.slice(0, 2);
  const table = MESSAGES[code === "ru" || code === "en" ? code : "uz"];
  return (key, variables = {}) => {
    const pattern = table?.[key];
    if (!pattern) throw new Error(`unknown message: ${key}`);
    return pattern
      .map((part) => (typeof part === "string" ? part : String(variables[part.v])))
      .join("");
  };
}
