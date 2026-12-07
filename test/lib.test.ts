import {
  apiProbe,
  bulkInsert,
  cpuProbe,
  cpuWall,
  dbProbe,
  errorProbe,
  fetchProbe,
  fetchSize,
  inspect,
  measure,
  summary,
  waitProbe,
} from "lib/infrastructure/container";
import { translator } from "lib/i18n/translate";
import { esc, menu, renderResult } from "lib/presentation/bot/ui";
import { beforeEach, describe, expect, it } from "vitest";
import { api, fetch, reset, state } from "./fakes/sdk.js";

beforeEach(reset);

describe("ui", () => {
  it("builds a 3x2 menu with p:<key> callback data", () => {
    const rows = menu(translator()).inline_keyboard;
    expect(rows.map((row) => row.map((button) => button.callback_data))).toEqual([
      ["p:db", "p:api"],
      ["p:fetch", "p:error"],
      ["p:cpu", "p:summary"],
    ]);
  });

  it("escapes HTML", () => {
    expect(esc("<a & b>")).toBe("&lt;a &amp; b&gt;");
  });

  it("renders a result, escaping untrusted values", () => {
    const text = renderResult({ kind: "db", ok: true, ms: 5, detail: { a: "<x>", b: { c: 1 } } });
    expect(text).toBe(
      '✅ <b>db</b> — <code>5 ms</code>\n\n• a: <code>&lt;x&gt;</code>\n• b: <code>{"c":1}</code>',
    );
  });

  it("renders a failure without detail", () => {
    expect(renderResult({ kind: "k", ok: false, ms: 1, detail: undefined })).toBe(
      "❌ <b>k</b> — <code>1 ms</code>\n",
    );
  });
});

describe("measure", () => {
  it("records a successful probe", async () => {
    const result = await measure("db", 42, () => Promise.resolve({ n: 1 }));
    expect(result).toMatchObject({ kind: "db", ok: true, detail: { n: 1 } });
    expect(state.inserts[0]?.values).toMatchObject({ kind: "db", ok: true, tgId: 42 });
  });

  it("swallows the probe error and records it", async () => {
    const failed = await measure("api", 1, () => Promise.reject(new Error("boom")));
    expect(failed).toMatchObject({ ok: false, detail: { error: "boom" } });
    // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- non-Error path
    const plain = await measure("api", 1, () => Promise.reject("text"));
    expect(plain.detail).toEqual({ error: "text" });
  });
});

describe("probes", () => {
  it("dbProbe upserts the visitor and returns counters", async () => {
    state.getResults.push({ runs: 3 });
    expect(await dbProbe(5)).toEqual({ runs: 3, probeRows: 7 });
    expect(state.inserts[0]?.conflict?.kind).toBe("update");
    expect(await dbProbe(5)).toEqual({ runs: 0, probeRows: 7 });
  });

  it("apiProbe returns the bot identity", async () => {
    expect(await apiProbe()).toEqual({ username: "probe_bot", id: 1 });
  });

  it("fetchProbe parses the trace body", async () => {
    expect(await fetchProbe()).toMatchObject({
      status: 200,
      ip: "149.154.0.1",
      colo: "AMS",
      loc: "NL",
    });
  });

  it("errorProbe reports whether Telegram threw", async () => {
    expect(await errorProbe()).toEqual({ threw: false });
    api.sendMessage.mockRejectedValueOnce({ code: 400, description: "chat not found" });
    expect(await errorProbe()).toEqual({ threw: true, code: 400, description: "chat not found" });
    api.sendMessage.mockRejectedValueOnce("net");
    expect(await errorProbe()).toEqual({ threw: true, code: null, description: "net" });
  });

  it("cpuProbe is deterministic", async () => {
    expect(await cpuProbe()).toEqual(await cpuProbe());
  });

  it("summary reports the last timestamp", async () => {
    state.allResults.push([{ kind: "db", n: 1 }]);
    state.getResults.push({ createdAt: 123 });
    expect(await summary()).toEqual({ kinds: [{ kind: "db", n: 1 }], lastAt: 123 });
    expect(await summary()).toEqual({ kinds: [], lastAt: null });
  });
});

describe("limits", () => {
  it("cpuWall measures every step", async () => {
    const out = await cpuWall([10, 20]);
    expect(out.map((step) => step.n)).toEqual([10, 20]);
  });

  it("fetchSize records size and errors", async () => {
    fetch.mockRejectedValueOnce(new Error("too large"));
    const out = await fetchSize([1, 2]);
    expect(out[0]).toMatchObject({ asked: 1, error: "too large" });
    expect(out[1]).toMatchObject({ asked: 2, status: 200 });
  });

  it("bulkInsert inserts n rows and always cleans up", async () => {
    const ok = await bulkInsert([3]);
    expect(ok[0]).toMatchObject({ n: 3 });
    expect(state.inserts[0]?.values).toHaveLength(3);
    state.insertError = new Error("too many variables");
    const failed = await bulkInsert([1]);
    expect(failed[0]).toMatchObject({ error: "too many variables" });
    expect(state.queries).toEqual(Array(2).fill("DELETE FROM probes WHERE tg_id = 999999"));
  });

  it("waitProbe resolves, or reports a missing timer", async () => {
    expect(await waitProbe(1)).toMatchObject({ asked: 1 });
    const timer = globalThis.setTimeout;
    Reflect.deleteProperty(globalThis, "setTimeout");
    try {
      const out = await waitProbe(1);
      expect(out.error).toContain("setTimeout");
    } finally {
      globalThis.setTimeout = timer;
    }
  });

  it("inspect only reads", async () => {
    state.allResults.push([{ tgId: 1 }], [{ kind: "db" }], [{ kind: "api" }]);
    expect(await inspect()).toEqual({
      visitors: [{ tgId: 1 }],
      byKind: [{ kind: "db" }],
      recent: [{ kind: "api" }],
    });
    expect(state.inserts).toEqual([]);
  });
});
