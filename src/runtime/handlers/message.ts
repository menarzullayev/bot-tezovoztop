// `message` — har kiruvchi xabar. Fayl nomi Telegram update turi bilan bir xil.
import { api } from "sdk";
import { remember } from "lib/infrastructure/container";
import { menu, esc } from "lib/presentation/bot/ui";
import { languageOf, t } from "lib/i18n/index";
import { guard } from "lib/presentation/bot/guard";

async function onMessage(message: TgMessage, ctx: { update: { update_id: number } }) {
  const text = message.text ?? "";
  const from = message.from ?? {};
  const locale = languageOf(from.language_code);

  // Har ko'rishda yozib qo'yamiz: `onConflictDoUpdate` ni haqiqiy oqimda
  // sinaydi va "necha marta kelgan" ni beradi.
  await remember(from);

  if (text.startsWith("/start") || text.startsWith("/menu")) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: t(locale, "welcome", {}),
      parse_mode: "HTML",
      reply_markup: menu(locale),
    });
    return;
  }

  // Boshqa har qanday matn: update_id bilan qaytaramiz — platforma
  // yangilanishni to'liq uzatayotganini ko'rsatadi.
  await api.sendMessage({
    chat_id: message.chat.id,
    text: t(locale, "echo", {
      text: esc(text.slice(0, 200)) || t(locale, "no-text", {}),
      updateId: String(ctx.update.update_id),
    }),
    parse_mode: "HTML",
  });
}

export default guard("message", onMessage);
