// What the application layer needs from the outside world. Implemented in
// lib/modules/*/infrastructure and wired in lib/infrastructure/container.js. Not deployed.

type StoredRow = Record<string, unknown>;

interface NewProbe {
  kind: string;
  ok: boolean;
  ms: number;
  detail: unknown;
  tgId: number;
}

interface ProbeStore {
  save(rows: NewProbe | NewProbe[]): PromiseLike<unknown>;
  count(): Promise<number>;
  totals(): Promise<StoredRow[]>;
  last(): Promise<StoredRow | null>;
  removeBulk(): Promise<unknown>;
  statsWithoutBulk(): Promise<StoredRow[]>;
  recentWithoutBulk(): Promise<StoredRow[]>;
}

interface Visitor {
  tgId: number;
  name: string;
  runs: number;
}

interface VisitorStore {
  addIfNew(visitor: Visitor): PromiseLike<unknown>;
  addRun(visitor: Visitor): PromiseLike<unknown>;
  find(tgId: number): Promise<StoredRow | null>;
  all(): Promise<StoredRow[]>;
}

interface TelegramPort {
  getMe(): Promise<{ id: number; username?: string }>;
  sendMessage(params: Record<string, unknown>): Promise<unknown>;
}

type HttpGet = (url: string) => Promise<{ status: number; text(): Promise<string> }>;
