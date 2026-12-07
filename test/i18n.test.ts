import { MESSAGES } from "lib/i18n/messages";
import { translator } from "lib/i18n/translate";
import { beforeEach, describe, expect, it } from "vitest";
import { compile, compileAll } from "../scripts/compile_locales.js";
import onCallback from "../handlers/callback_query.js";
import onMessage from "../handlers/message.js";
import { api, reset } from "./fakes/sdk.js";

beforeEach(reset);

describe("messages", () => {
  it("lib/i18n/messages.js is up to date with the .ftl files (run `pnpm i18n`)", () => {
    expect(MESSAGES).toEqual(compileAll());
  });

  it("picks ru and en from language_code and falls back to uz", () => {
    expect(translator("ru")("probe-started")).toBe("Запущено…");
    expect(translator("en-GB")("probe-started")).toBe("Started…");
    for (const code of [undefined, "uz", "de", ""]) {
      expect(translator(code)("probe-started")).toBe("Ishga tushdi…");
    }
  });

  it("fills variables and rejects an unknown key", () => {
    expect(translator("en")("echo", { text: "hi", updateId: 7 })).toBe(
      "Received: <code>hi</code>\nupdate_id: <code>7</code>\n\n/start — probe menu",
    );
    expect(() => translator()("nope")).toThrow("unknown message: nope");
  });

  it.each(["a = { -term }", "a =\n    .title = x", "-t = x", "{ broken"])(
    "refuses Fluent it cannot compile: %s",
    (source) => {
      expect(() => compile(source)).toThrow("unsupported");
    },
  );
});

describe("handlers use the sender's language", () => {
  const chat = { message_id: 1, chat: { id: 10 } };
  const from = { id: 2, language_code: "ru" };

  it("message: menu and echo", async () => {
    await onMessage({ ...chat, from, text: "/start" }, { update: { update_id: 1 } });
    await onMessage({ ...chat, from }, { update: { update_id: 1 } });
    expect(JSON.stringify(api.sendMessage.mock.calls[0]?.[0])).toContain("🗄 База");
    expect(api.sendMessage.mock.calls[1]?.[0]?.text).toContain("(нет текста)");
  });

  it("callback_query: answer and menu", async () => {
    await onCallback({ id: "q", data: "p:zzz", from, message: chat });
    await onCallback({ id: "q", data: "p:cpu", from, message: chat });
    expect(api.answerCallbackQuery.mock.calls[0]?.[0]?.text).toBe("Неизвестный зонд");
    expect(JSON.stringify(api.editMessageText.mock.calls[0]?.[0])).toContain("📊 Отчёт");
  });
});
