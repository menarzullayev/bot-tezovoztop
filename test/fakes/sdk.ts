// In-memory stand-in for the platform `sdk` module: records every call, returns queued results.
import { vi } from "vitest";

type Row = Record<string, unknown>;

export const state: {
  inserts: { values: unknown; conflict?: { kind: "nothing" | "update"; options: unknown } }[];
  queries: string[];
  getResults: (Row | null)[];
  allResults: Row[][];
  insertError: Error | null;
} = { inserts: [], queries: [], getResults: [], allResults: [], insertError: null };

export function reset(): void {
  state.inserts = [];
  state.queries = [];
  state.getResults = [];
  state.allResults = [];
  state.insertError = null;
  vi.clearAllMocks();
}

function insertBuilder(values: unknown) {
  const record: (typeof state.inserts)[number] = { values };
  state.inserts.push(record);
  const builder = {
    onConflictDoNothing(options: unknown) {
      record.conflict = { kind: "nothing", options };
      return builder;
    },
    onConflictDoUpdate(options: unknown) {
      record.conflict = { kind: "update", options };
      return builder;
    },
    then(resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) {
      const result = state.insertError ? Promise.reject(state.insertError) : Promise.resolve([]);
      return result.then(resolve, reject);
    },
  };
  return builder;
}

const select = {
  where: () => select,
  groupBy: () => select,
  orderBy: () => select,
  limit: () => select,
  get: () => Promise.resolve(state.getResults.shift() ?? null),
  all: () => Promise.resolve(state.allResults.shift() ?? []),
};

export const db = {
  insert: () => ({ values: insertBuilder }),
  select: () => ({ from: () => select }),
  $count: vi.fn(() => Promise.resolve(7)),
  run: (query: string) => {
    state.queries.push(query);
    return Promise.resolve([]);
  },
  all: (query: string) => {
    state.queries.push(query);
    return Promise.resolve(state.allResults.shift() ?? []);
  },
};

export const api = {
  getMe: vi.fn(() => Promise.resolve({ id: 1, username: "probe_bot" })),
  sendMessage: vi.fn<(params: Row) => Promise<unknown>>(() => Promise.resolve({})),
  editMessageText: vi.fn<(params: Row) => Promise<unknown>>(() => Promise.resolve({})),
  answerCallbackQuery: vi.fn<(params: Row) => Promise<unknown>>(() => Promise.resolve(true)),
};

const TRACE = "ip=149.154.0.1\ncolo=AMS\nloc=NL\n";

export const fetch = vi.fn<
  (
    url: string,
    options?: { method: string; body: string },
  ) => Promise<{ status: number; text: () => Promise<string> }>
>(() => Promise.resolve({ status: 200, text: () => Promise.resolve(TRACE) }));
