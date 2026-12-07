// Zondni o'lchaydi va natijani bazaga yozadi.
import { db } from "sdk";
import { probes } from "schema";

/**
 * Berilgan funksiyani ishga tushiradi, vaqtini o'lchaydi va `probes` ga yozadi.
 * Xato YUTILADI: zondning maqsadi platformani sinash, handler'ni yiqitish emas.
 *
 * @param {string} kind
 * @param {number} tgId
 * @param {() => Promise<unknown>} fn
 * @returns {Promise<ProbeResult>}
 */
export async function measure(kind, tgId, fn) {
  const started = Date.now();
  let ok = true;
  /** @type {unknown} */
  let detail;
  try {
    detail = await fn();
  } catch (error) {
    ok = false;
    detail = {
      error: String(
        error && /** @type {{ message?: string }} */ (error).message
          ? /** @type {{ message?: string }} */ (error).message
          : error,
      ),
    };
  }
  const ms = Date.now() - started;
  // Yozuvning O'ZI ham o'lchov: bazaga yozish qancha turishini ko'rsatadi.
  await db.insert(probes).values({ kind, ok, ms, detail, tgId });
  return { kind, ok, ms, detail };
}
