// Standart til `uz`, keyin `ru` va `en`.
import { messages, type Locale, type Messages } from "lib/i18n/messages_generated";

export type { Locale };

/** Telegram `language_code` (`ru`, `en-US`) bo'yicha; qolgan hammasi o'zbekcha. */
export function languageOf(code: string | undefined): Locale {
  const prefix = code?.split("-")[0]?.toLowerCase();
  return prefix === "ru" || prefix === "en" ? prefix : "uz";
}

export function t<K extends keyof Messages>(locale: Locale, key: K, args: Messages[K]): string {
  return messages[locale][key](args);
}
