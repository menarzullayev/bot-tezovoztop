// `message` — har kiruvchi xabar. Fayl nomi Telegram update turi bilan bir xil.
import { api } from "sdk";
import { remember } from "lib/infrastructure/container";
import { menu, esc } from "lib/presentation/bot/ui";
import { translator } from "lib/i18n/translate";

/**
 * @param {TgMessage} message
 * @param {{ update: { update_id: number } }} ctx
 */
export default async function (message, ctx) {
  const text = message.text ?? "";
  const from = message.from ?? {};
  const t = translator(from.language_code);

  // Har ko'rishda yozib qo'yamiz: `onConflictDoUpdate` ni haqiqiy oqimda
  // sinaydi va "necha marta kelgan" ni beradi.
  await remember(from);

  if (text.startsWith("/start") || text.startsWith("/menu")) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: t("welcome"),
      parse_mode: "HTML",
      reply_markup: menu(t),
    });
    return;
  }

  // Boshqa har qanday matn: update_id bilan qaytaramiz — platforma
  // yangilanishni to'liq uzatayotganini ko'rsatadi.
  await api.sendMessage({
    chat_id: message.chat.id,
    text: t("echo", {
      text: esc(text.slice(0, 200)) || t("no-text"),
      updateId: ctx.update.update_id,
    }),
    parse_mode: "HTML",
  });
}
