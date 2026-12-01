// Sinov jadvallari — Serverless'ning SQLite'ini haqiqiy ish bilan tekshiradi.
// Foreign key ATAYLAB yo'q: platforma `PRAGMA foreign_keys` ni o'chirib
// ishlaydi va `.references()` e'lon paytida XATO beradi (AGENTS.md).
import { table, text, integer, boolean, json, index, sql } from 'sdk/db';

//: Har bir zond ishga tushganda bitta qator. Ustunlar ataylab har xil turda:
//: matn, butun son, mantiqiy, JSON va vaqt belgisi — turlarning hammasi
//: haqiqatan ishlashini bir jadvalning o'zi ko'rsatadi.
export const probes = table(
  'probes',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    kind: text('kind').notNull(),
    ok: boolean('ok').notNull(),
    ms: integer('ms').notNull(),
    detail: json('detail'),
    tgId: integer('tg_id').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  },
  (t) => [index('probes_kind_idx').on(t.kind), index('probes_tg_idx').on(t.tgId)],
);

//: `onConflictDoUpdate` ni sinash uchun — unique ustun kerak.
export const visitors = table('visitors', {
  tgId: integer('tg_id').primaryKey(),
  name: text('name').notNull(),
  runs: integer('runs').notNull().default(0),
  firstSeen: integer('first_seen', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});
