// `probes` jadvali ustidagi so'rovlar.
import { db } from "sdk";
import { desc, sql } from "sdk/db";
import { probes } from "schema";
import { BULK_USER } from "lib/modules/probes/domain/measurement";

/** @type {ProbeStore} */
export const probeStore = {
  save: (rows) => db.insert(probes).values(rows),
  count: () => db.$count(probes),
  totals: () =>
    db
      .select({
        kind: probes.kind,
        n: sql`count(*)`,
        avg: sql`round(avg(ms))`,
        worst: sql`max(ms)`,
      })
      .from(probes)
      .groupBy(probes.kind)
      .all(),
  last: () => db.select().from(probes).orderBy(desc(probes.id)).limit(1).get(),
  removeBulk: () => db.run(`DELETE FROM probes WHERE tg_id = ${BULK_USER}`),
  statsWithoutBulk: () =>
    db.all(
      `SELECT kind, count(*) n, round(avg(ms)) avg, max(ms) worst, max(created_at) last FROM probes WHERE tg_id <> ${BULK_USER} GROUP BY kind ORDER BY last DESC`,
    ),
  recentWithoutBulk: () =>
    db.all(
      `SELECT kind, ok, ms, tg_id, created_at FROM probes WHERE tg_id <> ${BULK_USER} ORDER BY id DESC LIMIT 8`,
    ),
};
