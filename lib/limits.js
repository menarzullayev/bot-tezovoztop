// Chegara zondlari: platforma QAYERDA sinishini qidiradi.
// Har biri xatoni yutadi va o'lchovni qaytaradi — maqsad yiqilish emas,
// yiqilish NUQTASINI topish.
import { db, fetch } from "sdk";
import { probes, visitors } from "schema";

/** Protsessor: iteratsiya sonini oshirib borib chegarani qidiradi. */
export async function cpuWall(steps = [5e6, 5e7, 2e8, 5e8]) {
  const out = [];
  for (const n of steps) {
    const t = Date.now();
    let acc = 0;
    for (let i = 1; i <= n; i += 1) acc = (acc + i * 2654435761) % 4294967296;
    out.push({ n, ms: Date.now() - t, checksum: acc });
  }
  return out;
}

/** Katta javob: hujjatdagi 30 MB chegarasi haqiqatmi. */
export async function fetchSize(bytesList = [1e6, 1e7, 3e7, 5e7]) {
  const out = [];
  for (const bytes of bytesList) {
    const t = Date.now();
    try {
      const res = await fetch(`https://speed.cloudflare.com/__down?bytes=${bytes}`);
      const body = await res.text();
      out.push({ asked: bytes, got: body.length, status: res.status, ms: Date.now() - t });
    } catch (error) {
      out.push({
        asked: bytes,
        ms: Date.now() - t,
        error: String(error && /** @type {{ message?: string }} */ (error).message),
      });
    }
  }
  return out;
}

/** Ommaviy yozuv: SQLite o'zgaruvchilar chegarasi qayerda urilaydi. */
export async function bulkInsert(counts = [100, 1000, 5000]) {
  const out = [];
  for (const n of counts) {
    const rows = Array.from({ length: n }, (_, i) => ({
      kind: "bulk",
      ok: true,
      ms: 0,
      detail: { i },
      tgId: 999999,
    }));
    const t = Date.now();
    try {
      await db.insert(probes).values(rows);
      out.push({ n, ms: Date.now() - t });
    } catch (error) {
      out.push({
        n,
        ms: Date.now() - t,
        error: String(error && /** @type {{ message?: string }} */ (error).message),
      });
    }
  }
  await db.run("DELETE FROM probes WHERE tg_id = 999999");
  return out;
}

/** Taymer bormi va uzoq kutish mumkinmi. */
export async function waitProbe(ms = 3000) {
  const t = Date.now();
  try {
    await new Promise((resolve) => setTimeout(resolve, ms));
    return { asked: ms, actual: Date.now() - t };
  } catch (error) {
    return {
      asked: ms,
      actual: Date.now() - t,
      error: String(error && /** @type {{ message?: string }} */ (error).message),
    };
  }
}

/** FAQAT o'qiydi: haqiqiy Telegram yo'lidan nima kelganini ko'rsatadi. */
export async function inspect() {
  const people = await db.select().from(visitors).all();
  const rows = await db.all(
    "SELECT kind, count(*) n, round(avg(ms)) avg, max(ms) worst, max(created_at) last FROM probes WHERE tg_id <> 999999 GROUP BY kind ORDER BY last DESC",
  );
  const recent = await db.all(
    "SELECT kind, ok, ms, tg_id, created_at FROM probes WHERE tg_id <> 999999 ORDER BY id DESC LIMIT 8",
  );
  return { visitors: people, byKind: rows, recent };
}
