import onCallback from "handlers/callback_query";
import onMessage from "handlers/message";
import { languageOf, t } from "lib/i18n/index";
import { guard } from "lib/presentation/bot/guard";
import { beforeEach, describe, expect, it } from "vitest";
import { api, reset } from "./fakes/sdk.js";

beforeEach(reset);

const chat = { message_id: 1, chat: { id: 10 } };
const from = { id: 2, language_code: "ru" };

describe("language", () => {
  it("picks ru and en from language_code and falls back to uz", () => {
    expect(languageOf("ru")).toBe("ru");
    expect(languageOf("en-GB")).toBe("en");
    for (const code of [undefined, "uz", "de", ""]) expect(languageOf(code)).toBe("uz");
    expect(t("en", "echo", { text: "hi", updateId: "7" })).toBe(
      "Received: <code>hi</code>\nupdate_id: <code>7</code>\n\n/start — probe menu",
    );
  });

  it("message: menu and echo in the sender's language", async () => {
    await onMessage({ ...chat, from, text: "/start" }, { update: { update_id: 1 } });
    await onMessage({ ...chat, from }, { update: { update_id: 1 } });
    expect(JSON.stringify(api.sendMessage.mock.calls[0]?.[0])).toContain("🗄 База");
    expect(api.sendMessage.mock.calls[1]?.[0]?.text).toContain("(нет текста)");
  });

  it("callback_query: answer and menu in the sender's language", async () => {
    await onCallback({ id: "q", data: "p:zzz", from, message: chat });
    await onCallback({ id: "q", data: "p:cpu", from, message: chat });
    expect(api.answerCallbackQuery.mock.calls[0]?.[0]?.text).toBe("Неизвестный зонд");
    expect(JSON.stringify(api.editMessageText.mock.calls[0]?.[0])).toContain("📊 Отчёт");
  });
});

describe("guard", () => {
  it("passes arguments and the result through", async () => {
    const wrapped = guard("x", (a: number, b: number) => Promise.resolve(a + b));
    expect(await wrapped(2, 3)).toBe(5);
  });

  it("rethrows what the handler throws", async () => {
    api.sendMessage.mockRejectedValueOnce(new Error("blocked"));
    await expect(
      onMessage({ ...chat, text: "/start" }, { update: { update_id: 1 } }),
    ).rejects.toThrow("blocked");
  });
});
