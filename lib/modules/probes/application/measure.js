// Zondni o'lchaydi va natijani bazaga yozadi.
import { errorText } from "lib/modules/probes/domain/measurement";

/**
 * Berilgan funksiyani ishga tushiradi, vaqtini o'lchaydi va `probes` ga yozadi.
 * Xato YUTILADI: zondning maqsadi platformani sinash, handler'ni yiqitish emas.
 *
 * @param {ProbeStore} store
 */
export function createMeasure(store) {
  /**
   * @param {string} kind
   * @param {number} tgId
   * @param {() => Promise<unknown>} fn
   * @returns {Promise<ProbeResult>}
   */
  return async function measure(kind, tgId, fn) {
    const started = Date.now();
    let ok = true;
    /** @type {unknown} */
    let detail;
    try {
      detail = await fn();
    } catch (error) {
      ok = false;
      detail = { error: errorText(error) };
    }
    const ms = Date.now() - started;
    // Yozuvning O'ZI ham o'lchov: bazaga yozish qancha turishini ko'rsatadi.
    await store.save({ kind, ok, ms, detail, tgId });
    return { kind, ok, ms, detail };
  };
}
