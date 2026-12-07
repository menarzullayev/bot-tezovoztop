// Zondlarning o'zi. Har biri platformaning bitta qirrasini tekshiradi va
// o'lchanadigan natija qaytaradi.
import { parseTrace, spin } from "lib/modules/probes/domain/measurement";

//: Cloudflare'ning trace uchi — kichik, barqaror va javobida chiqish IP'si
//: bilan ma'lumot markazi kodi bor. Ya'ni u nafaqat "tarmoq ishlaydimi",
//: balki "kod QAYERDA ishlayapti" degan savolga ham javob beradi.
const TRACE_URL = "https://www.cloudflare.com/cdn-cgi/trace";

/** @param {{ store: ProbeStore, visitors: VisitorStore, telegram: TelegramPort, http: HttpGet }} ports */
export function createProbes({ store, visitors, telegram, http }) {
  /** Baza: yozish, o'qish va sanash — uchalasi bitta aylanishda.
   * @param {number} tgId
   */
  async function dbProbe(tgId) {
    const marker = `probe-${Date.now()}`;
    await visitors.addRun({ tgId, name: marker, runs: 1 });
    const row = await visitors.find(tgId);
    const total = await store.count();
    return { runs: row ? row.runs : 0, probeRows: total };
  }

  /** Bot API: SDK envelope'ni ochib beradimi va qancha turadi. */
  async function apiProbe() {
    const me = await telegram.getMe();
    return { username: me.username, id: me.id };
  }

  /** Tashqi HTTP + kod qaysi ma'lumot markazida ishlayotgani. */
  async function fetchProbe() {
    const res = await http(TRACE_URL);
    const body = await res.text();
    const map = parseTrace(body);
    return { status: res.status, bytes: body.length, ip: map.ip, colo: map.colo, loc: map.loc };
  }

  /** Xato yo'li: `BotApiError` haqiqatan kod bilan keladimi. */
  async function errorProbe() {
    try {
      // Mavjud bo'lmagan chat — Telegram 400 qaytarishi kerak.
      await telegram.sendMessage({ chat_id: 1, text: "bu yetib bormaydi" });
      return { threw: false };
    } catch (error) {
      const e = /** @type {{ code?: number, description?: string }} */ (error);
      return { threw: true, code: e.code ?? null, description: e.description ?? String(error) };
    }
  }

  /** Protsessor: chegara bormi va qanchalik tez. */
  async function cpuProbe() {
    const acc = spin(5_000_000);
    return { iterations: 5_000_000, checksum: acc };
  }

  /** Yig'ma hisobot — bazadan o'qiladi, ya'ni o'lchovlar saqlanayotganini ko'rsatadi. */
  async function summary() {
    const rows = await store.totals();
    const last = await store.last();
    return { kinds: rows, lastAt: last ? last.createdAt : null };
  }

  return { dbProbe, apiProbe, fetchProbe, errorProbe, cpuProbe, summary };
}
