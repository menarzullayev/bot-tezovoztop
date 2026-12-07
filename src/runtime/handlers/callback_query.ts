// `callback_query` — inline tugma bosilganda. Zondni ishga tushiradi va
// natijani o'sha xabarning o'ziga yozadi.
import { api } from "sdk";
import { menu, renderResult } from "lib/presentation/bot/ui";
import { languageOf, t } from "lib/i18n/index";
import { guard } from "lib/presentation/bot/guard";
import {
  apiProbe,
  cpuProbe,
  dbProbe,
  errorProbe,
  fetchProbe,
  measure,
  summary,
} from "lib/infrastructure/container";

const RUNNERS: Record<string, ((tgId: number) => Promise<unknown>) | undefined> = {
  db: (tgId) => dbProbe(tgId),
  api: () => apiProbe(),
  fetch: () => fetchProbe(),
  error: () => errorProbe(),
  cpu: () => cpuProbe(),
  summary: () => summary(),
};

async function onCallback(query: TgCallbackQuery) {
  const locale = languageOf(query.from?.language_code);
  const data = query.data ?? "";
  const key = data.startsWith("p:") ? data.slice(2) : "";
  // key tashqaridan keladi: `constructor` kabi meros nomlar zond emas.
  const runner = Object.hasOwn(RUNNERS, key) ? RUNNERS[key] : undefined;

  if (!runner) {
    await api.answerCallbackQuery({
      callback_query_id: query.id,
      text: t(locale, "unknown-probe", {}),
    });
    return;
  }

  // Telegram javobni 10 soniya kutadi — avval tugmani bo'shatamiz, keyin
  // o'lchaymiz. Aks holda og'ir zond "soat" bo'lib qotib turardi.
  await api.answerCallbackQuery({
    callback_query_id: query.id,
    text: t(locale, "probe-started", {}),
  });

  const tgId = query.from?.id ?? 0;
  const result = await measure(key, tgId, () => runner(tgId));

  await api.editMessageText({
    chat_id: query.message.chat.id,
    message_id: query.message.message_id,
    text: renderResult(result),
    parse_mode: "HTML",
    reply_markup: menu(locale),
  });
}

export default guard("callback_query", onCallback);
