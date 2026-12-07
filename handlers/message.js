// `message` — har kiruvchi xabar. Fayl nomi Telegram update turi bilan bir xil.
import { api, db } from "sdk";
import { visitors } from "schema";
import { menu, WELCOME, esc } from "lib/ui";

/**
 * @param {TgMessage} message
 * @param {{ update: { update_id: number } }} ctx
 */
export default async function (message, ctx) {
  const text = message.text ?? "";
  const from = message.from ?? {};

  // Har ko'rishda yozib qo'yamiz: `onConflictDoUpdate` ni haqiqiy oqimda
  // sinaydi va "necha marta kelgan" ni beradi.
  await db
    .insert(visitors)
    .values({ tgId: from.id ?? 0, name: from.first_name ?? "noma'lum", runs: 0 })
    .onConflictDoNothing({ target: visitors.tgId });

  if (text.startsWith("/start") || text.startsWith("/menu")) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: WELCOME,
      parse_mode: "HTML",
      reply_markup: menu(),
    });
    return;
  }

  // Boshqa har qanday matn: update_id bilan qaytaramiz — platforma
  // yangilanishni to'liq uzatayotganini ko'rsatadi.
  await api.sendMessage({
    chat_id: message.chat.id,
    text: [
      `Qabul qilindi: <code>${esc(text.slice(0, 200)) || "(matn yo'q)"}</code>`,
      `update_id: <code>${ctx.update.update_id}</code>`,
      "",
      "/start — zond menyusi",
    ].join("\n"),
    parse_mode: "HTML",
  });
}
