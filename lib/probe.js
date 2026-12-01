// Zondni o'lchaydi va natijani bazaga yozadi.
import { db } from 'sdk';
import { probes } from 'schema';

/**
 * Berilgan funksiyani ishga tushiradi, vaqtini o'lchaydi va `probes` ga yozadi.
 * Xato YUTILADI: zondning maqsadi platformani sinash, handler'ni yiqitish emas.
 */
export async function measure(kind, tgId, fn) {
  const started = Date.now();
  let ok = true;
  let detail;
  try {
    detail = await fn();
  } catch (error) {
    ok = false;
    detail = { error: String(error && error.message ? error.message : error) };
  }
  const ms = Date.now() - started;
  // Yozuvning O'ZI ham o'lchov: bazaga yozish qancha turishini ko'rsatadi.
  await db.insert(probes).values({ kind, ok, ms, detail, tgId });
  return { kind, ok, ms, detail };
}
