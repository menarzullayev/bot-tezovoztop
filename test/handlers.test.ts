import { beforeEach, describe, expect, it, vi } from "vitest";
import onCallback from "handlers/callback_query";
import onMessage from "handlers/message";
import onPreCheckout from "handlers/pre_checkout_query";
import onShipping from "handlers/shipping_query";
import { api, reset, state } from "./fakes/sdk.js";

beforeEach(() => {
  reset();
  vi.spyOn(console, "log").mockImplementation(() => undefined);
});

const ctx = { update: { update_id: 99 } };
const message = (text?: string) => ({
  message_id: 1,
  chat: { id: 10 },
  from: { id: 20, first_name: "Ali" },
  ...(text === undefined ? {} : { text }),
});

describe("message", () => {
  it("records the visitor and shows the menu on /start and /menu", async () => {
    await onMessage(message("/start"), ctx);
    await onMessage(message("/menu"), ctx);
    expect(state.inserts[0]).toMatchObject({
      values: { tgId: 20, name: "Ali", runs: 0 },
      conflict: { kind: "nothing" },
    });
    expect(api.sendMessage).toHaveBeenCalledTimes(2);
    expect(api.sendMessage.mock.calls[0]?.[0]).toMatchObject({ chat_id: 10, parse_mode: "HTML" });
    expect(api.sendMessage.mock.calls[0]?.[0]).toHaveProperty("reply_markup");
  });

  it("echoes other text escaped, with the update id", async () => {
    await onMessage(message("<hi>"), ctx);
    expect(api.sendMessage.mock.calls[0]?.[0]?.text).toBe(
      "Qabul qilindi: <code>&lt;hi&gt;</code>\nupdate_id: <code>99</code>\n\n/start — zond menyusi",
    );
  });

  it("handles a message without text or sender", async () => {
    await onMessage({ message_id: 1, chat: { id: 10 } }, ctx);
    expect(state.inserts[0]?.values).toMatchObject({ tgId: 0, name: "noma'lum" });
    expect(api.sendMessage.mock.calls[0]?.[0]?.text).toContain("(matn yo'q)");
  });
});

describe("callback_query", () => {
  const query = (data?: string) => ({
    id: "q1",
    from: { id: 20 },
    message: message(),
    ...(data === undefined ? {} : { data }),
  });

  it.each(["p:db", "p:api", "p:fetch", "p:error", "p:cpu", "p:summary"])(
    "runs %s, answers first and edits the message",
    async (data) => {
      await onCallback(query(data));
      expect(api.answerCallbackQuery).toHaveBeenCalledWith({
        callback_query_id: "q1",
        text: "Ishga tushdi…",
      });
      const edit = api.editMessageText.mock.calls[0]?.[0];
      expect(edit).toMatchObject({ chat_id: 10, message_id: 1, parse_mode: "HTML" });
      expect(edit?.text).toContain(`<b>${data.slice(2)}</b>`);
    },
  );

  it.each([
    "p:nope",
    "x",
    undefined,
    "",
    "p:",
    "p:constructor",
    "p:toString",
    "p:hasOwnProperty",
    "p:__proto__",
  ])("rejects unknown data %s", async (data) => {
    await onCallback(query(data));
    expect(api.answerCallbackQuery).toHaveBeenCalledWith({
      callback_query_id: "q1",
      text: "Noma'lum zond",
    });
    expect(api.editMessageText).not.toHaveBeenCalled();
    expect(state.inserts).toEqual([]);
  });
});

describe("run entrypoints", () => {
  it("shipping_query runs all six probes in order", async () => {
    const out = await onShipping(undefined);
    expect(out.map((r) => r.kind)).toEqual(["db", "api", "fetch", "error", "cpu", "summary"]);
    expect(out.every((r) => r.ok)).toBe(true);
  });

  it("shipping_query logs a failed probe and goes on", async () => {
    api.getMe.mockRejectedValueOnce(new Error("down"));
    const out = await onShipping({ tgId: 5 });
    expect(out[1]).toMatchObject({ kind: "api", ok: false });
    expect(out).toHaveLength(6);
  });

  it("pre_checkout_query runs the named limit probe", async () => {
    expect(await onPreCheckout({ probe: "cpu", arg: [5] })).toMatchObject([{ n: 5 }]);
  });

  it.each(["constructor", "toString", "__proto__"])(
    "pre_checkout_query refuses the inherited name %s",
    async (probe) => {
      expect(await onPreCheckout({ probe })).toMatchObject({ error: `noma'lum zond: ${probe}` });
    },
  );

  it("pre_checkout_query refuses an unknown probe", async () => {
    expect(await onPreCheckout({ probe: "zzz" })).toEqual({
      error: "noma'lum zond: zzz",
      mavjud: ["cpu", "fetch", "bulk", "wait", "inspect"],
    });
  });
});
