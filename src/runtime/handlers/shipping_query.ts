// O'lchov uchun kirish nuqtasi.
//
// `tgcloud run` FAQAT `handlers/` dagi modullarni bajaradi, handler nomi esa
// Telegram update turi bo'lishi shart. `shipping_query` ataylab tanlandi: u
// faqat haqiqiy to'lov oqimida keladi, bu botda esa to'lov umuman yo'q —
// ya'ni bu handler o'z-o'zidan hech qachon ishga tushmaydi va faqat
// `npx tgcloud run shipping_query` bilan chaqiriladi.
import {
  apiProbe,
  cpuProbe,
  dbProbe,
  errorProbe,
  fetchProbe,
  measure,
  summary,
} from "lib/infrastructure/container";
import { guard } from "lib/presentation/bot/guard";

async function onShipping(args: { tgId?: number } | undefined) {
  const tgId = (args && args.tgId) || 900001;
  const order: [string, () => Promise<unknown>][] = [
    ["db", () => dbProbe(tgId)],
    ["api", () => apiProbe()],
    ["fetch", () => fetchProbe()],
    ["error", () => errorProbe()],
    ["cpu", () => cpuProbe()],
    ["summary", () => summary()],
  ];

  const out = [];
  for (const [kind, fn] of order) {
    const r = await measure(kind, tgId, fn);
    console.log(
      `${r.ok ? "OK  " : "XATO"} ${kind.padEnd(8)} ${String(r.ms).padStart(6)} ms  ${JSON.stringify(r.detail)}`,
    );
    out.push(r);
  }
  return out;
}

export default guard("shipping_query", onShipping);
