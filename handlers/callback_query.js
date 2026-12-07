// `callback_query` — inline tugma bosilganda. Zondni ishga tushiradi va
// natijani o'sha xabarning o'ziga yozadi.
import { api } from "sdk";
import { menu, renderResult } from "lib/presentation/bot/ui";
import { translator } from "lib/i18n/translate";
import {
  apiProbe,
  cpuProbe,
  dbProbe,
  errorProbe,
  fetchProbe,
  measure,
  summary,
} from "lib/infrastructure/container";

/** @type {Record<string, ((tgId: number) => Promise<unknown>) | undefined>} */
const RUNNERS = {
  db: (tgId) => dbProbe(tgId),
  api: () => apiProbe(),
  fetch: () => fetchProbe(),
  error: () => errorProbe(),
  cpu: () => cpuProbe(),
  summary: () => summary(),
};

/** @param {TgCallbackQuery} query */
export default async function (query) {
  const t = translator(query.from?.language_code);
  const data = query.data ?? "";
  const key = data.startsWith("p:") ? data.slice(2) : "";
  const runner = RUNNERS[key];

  if (!runner) {
    await api.answerCallbackQuery({ callback_query_id: query.id, text: t("unknown-probe") });
    return;
  }

  // Telegram javobni 10 soniya kutadi — avval tugmani bo'shatamiz, keyin
  // o'lchaymiz. Aks holda og'ir zond "soat" bo'lib qotib turardi.
  await api.answerCallbackQuery({ callback_query_id: query.id, text: t("probe-started") });

  const tgId = query.from?.id ?? 0;
  const result = await measure(key, tgId, () => runner(tgId));

  await api.editMessageText({
    chat_id: query.message.chat.id,
    message_id: query.message.message_id,
    text: renderResult(result),
    parse_mode: "HTML",
    reply_markup: menu(t),
  });
}
