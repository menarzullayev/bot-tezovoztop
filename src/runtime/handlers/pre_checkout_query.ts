// Chegara o'lchovlari uchun kirish nuqtasi — `shipping_query` bilan bir xil
// sabab: bu botda to'lov yo'q, ya'ni handler o'z-o'zidan hech qachon
// ishga tushmaydi.
//
//   npx tgcloud run pre_checkout_query "{ probe: 'cpu' }"
import { bulkInsert, cpuWall, fetchSize, inspect, waitProbe } from "lib/infrastructure/container";
import { guard } from "lib/presentation/bot/guard";

type Runner = (arg?: unknown) => Promise<unknown>;

const RUNNERS: Record<string, Runner | undefined> = {
  cpu: cpuWall as Runner,
  fetch: fetchSize as Runner,
  bulk: bulkInsert as Runner,
  wait: waitProbe as Runner,
  inspect,
};

async function onPreCheckout(args: { probe?: string; arg?: unknown } | undefined) {
  const name = (args && args.probe) || "cpu";
  // name tashqaridan keladi: `constructor` kabi meros nomlar zond emas.
  const runner = Object.hasOwn(RUNNERS, name) ? RUNNERS[name] : undefined;
  if (!runner) return { error: `noma'lum zond: ${name}`, mavjud: Object.keys(RUNNERS) };

  const started = Date.now();
  const result = await runner(args && args.arg);
  console.log(`${name}: ${Date.now() - started} ms jami`);
  return result;
}

export default guard("pre_checkout_query", onPreCheckout);
