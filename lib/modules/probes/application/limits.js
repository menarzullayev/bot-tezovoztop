// Chegara zondlari: platforma QAYERDA sinishini qidiradi.
// Har biri xatoni yutadi va o'lchovni qaytaradi — maqsad yiqilish emas,
// yiqilish NUQTASINI topish.
import { BULK_USER, errorMessage, spin } from "lib/modules/probes/domain/measurement";

/** @param {{ store: ProbeStore, visitors: VisitorStore, http: HttpGet }} ports */
export function createLimits({ store, visitors, http }) {
  /** Protsessor: iteratsiya sonini oshirib borib chegarani qidiradi. */
  async function cpuWall(steps = [5e6, 5e7, 2e8, 5e8]) {
    const out = [];
    for (const n of steps) {
      const t = Date.now();
      const acc = spin(n);
      out.push({ n, ms: Date.now() - t, checksum: acc });
    }
    return out;
  }

  /** Katta javob: hujjatdagi 30 MB chegarasi haqiqatmi. */
  async function fetchSize(bytesList = [1e6, 1e7, 3e7, 5e7]) {
    const out = [];
    for (const bytes of bytesList) {
      const t = Date.now();
      try {
        const res = await http(`https://speed.cloudflare.com/__down?bytes=${bytes}`);
        const body = await res.text();
        out.push({ asked: bytes, got: body.length, status: res.status, ms: Date.now() - t });
      } catch (error) {
        out.push({
          asked: bytes,
          ms: Date.now() - t,
          error: errorMessage(error),
        });
      }
    }
    return out;
  }

  /** Ommaviy yozuv: SQLite o'zgaruvchilar chegarasi qayerda urilaydi. */
  async function bulkInsert(counts = [100, 1000, 5000]) {
    const out = [];
    for (const n of counts) {
      const rows = Array.from({ length: n }, (_, i) => ({
        kind: "bulk",
        ok: true,
        ms: 0,
        detail: { i },
        tgId: BULK_USER,
      }));
      const t = Date.now();
      try {
        await store.save(rows);
        out.push({ n, ms: Date.now() - t });
      } catch (error) {
        out.push({
          n,
          ms: Date.now() - t,
          error: errorMessage(error),
        });
      }
    }
    await store.removeBulk();
    return out;
  }

  /** Taymer bormi va uzoq kutish mumkinmi. */
  async function waitProbe(ms = 3000) {
    const t = Date.now();
    try {
      await new Promise((resolve) => setTimeout(resolve, ms));
      return { asked: ms, actual: Date.now() - t };
    } catch (error) {
      return {
        asked: ms,
        actual: Date.now() - t,
        error: errorMessage(error),
      };
    }
  }

  /** FAQAT o'qiydi: haqiqiy Telegram yo'lidan nima kelganini ko'rsatadi. */
  async function inspect() {
    const people = await visitors.all();
    const rows = await store.statsWithoutBulk();
    const recent = await store.recentWithoutBulk();
    return { visitors: people, byKind: rows, recent };
  }

  return { cpuWall, fetchSize, bulkInsert, waitProbe, inspect };
}
