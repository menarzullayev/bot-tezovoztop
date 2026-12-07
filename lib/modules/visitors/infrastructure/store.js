// `visitors` jadvali ustidagi so'rovlar.
import { db } from "sdk";
import { eq, sql } from "sdk/db";
import { visitors } from "schema";

/** @param {Visitor} visitor */
const insert = (visitor) => db.insert(visitors).values(visitor);

/** @type {VisitorStore} */
export const visitorStore = {
  addIfNew: (visitor) => insert(visitor).onConflictDoNothing({ target: visitors.tgId }),
  addRun: (visitor) =>
    insert(visitor).onConflictDoUpdate({
      target: visitors.tgId,
      set: { runs: sql`runs + 1` },
    }),
  find: (tgId) => db.select().from(visitors).where(eq(visitors.tgId, tgId)).get(),
  all: () => db.select().from(visitors).all(),
};
