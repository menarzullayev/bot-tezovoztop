// Chegara o'lchovlari uchun kirish nuqtasi — `shipping_query` bilan bir xil
// sabab: bu botda to'lov yo'q, ya'ni handler o'z-o'zidan hech qachon
// ishga tushmaydi.
//
//   npx tgcloud run pre_checkout_query "{ probe: 'cpu' }"
import { bulkInsert, cpuWall, fetchSize, inspect, waitProbe } from "lib/infrastructure/container";

/** @type {Record<string, ((arg?: any) => Promise<unknown>) | undefined>} */
const RUNNERS = { cpu: cpuWall, fetch: fetchSize, bulk: bulkInsert, wait: waitProbe, inspect };

/** @param {{ probe?: string, arg?: unknown } | undefined} args */
export default async function (args) {
  const name = (args && args.probe) || "cpu";
  const runner = RUNNERS[name];
  if (!runner) return { error: `noma'lum zond: ${name}`, mavjud: Object.keys(RUNNERS) };

  const started = Date.now();
  const result = await runner(args && args.arg);
  console.log(`${name}: ${Date.now() - started} ms jami`);
  return result;
}
