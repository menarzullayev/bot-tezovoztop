// Zondlarning o'zi. Har biri platformaning bitta qirrasini tekshiradi va
// o'lchanadigan natija qaytaradi.
import { api, db, fetch } from "sdk";
import { desc, eq, sql } from "sdk/db";
import { probes, visitors } from "schema";

//: Cloudflare'ning trace uchi — kichik, barqaror va javobida chiqish IP'si
//: bilan ma'lumot markazi kodi bor. Ya'ni u nafaqat "tarmoq ishlaydimi",
//: balki "kod QAYERDA ishlayapti" degan savolga ham javob beradi.
const TRACE_URL = "https://www.cloudflare.com/cdn-cgi/trace";

/** Baza: yozish, o'qish va sanash — uchalasi bitta aylanishda.
 * @param {number} tgId
 */
export async function dbProbe(tgId) {
  const marker = `probe-${Date.now()}`;
  await db
    .insert(visitors)
    .values({ tgId, name: marker, runs: 1 })
    .onConflictDoUpdate({ target: visitors.tgId, set: { runs: sql`runs + 1` } });
  const row = await db.select().from(visitors).where(eq(visitors.tgId, tgId)).get();
  const total = await db.$count(probes);
  return { runs: row ? row.runs : 0, probeRows: total };
}

/** Bot API: SDK envelope'ni ochib beradimi va qancha turadi. */
export async function apiProbe() {
  const me = await api.getMe();
  return { username: me.username, id: me.id };
}

/** Tashqi HTTP + kod qaysi ma'lumot markazida ishlayotgani. */
export async function fetchProbe() {
  const res = await fetch(TRACE_URL);
  const body = await res.text();
  const map = Object.fromEntries(
    body
      .trim()
      .split("\n")
      .map((line) => /** @type {[string, string]} */ (line.split("="))),
  );
  return { status: res.status, bytes: body.length, ip: map.ip, colo: map.colo, loc: map.loc };
}

/** Xato yo'li: `BotApiError` haqiqatan kod bilan keladimi. */
export async function errorProbe() {
  try {
    // Mavjud bo'lmagan chat — Telegram 400 qaytarishi kerak.
    await api.sendMessage({ chat_id: 1, text: "bu yetib bormaydi" });
    return { threw: false };
  } catch (error) {
    const e = /** @type {{ code?: number, description?: string }} */ (error);
    return { threw: true, code: e.code ?? null, description: e.description ?? String(error) };
  }
}

/** Protsessor: chegara bormi va qanchalik tez. */
export async function cpuProbe() {
  let acc = 0;
  for (let i = 1; i <= 5_000_000; i += 1) {
    acc = (acc + i * 2654435761) % 4294967296;
  }
  return { iterations: 5_000_000, checksum: acc };
}

/** Yig'ma hisobot — bazadan o'qiladi, ya'ni o'lchovlar saqlanayotganini ko'rsatadi. */
export async function summary() {
  const rows = await db
    .select({ kind: probes.kind, n: sql`count(*)`, avg: sql`round(avg(ms))`, worst: sql`max(ms)` })
    .from(probes)
    .groupBy(probes.kind)
    .all();
  const last = await db.select().from(probes).orderBy(desc(probes.id)).limit(1).get();
  return { kinds: rows, lastAt: last ? last.createdAt : null };
}
