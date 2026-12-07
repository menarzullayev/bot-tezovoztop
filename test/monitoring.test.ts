import { describe, expect, it, vi } from "vitest";

import { heartbeat, isHealthy, SLUG } from "../scripts/heartbeat.ts";
import { envelopeUrl, reportError, scrub } from "lib/infrastructure/observability/sentry";
import { fetch as sdkFetch } from "./fakes/sdk.js";

const DSN = "https://publickey@o1.ingest.sentry.io/42";

describe("error reporting", () => {
  it("builds the envelope address and rejects a bad DSN", () => {
    expect(envelopeUrl(DSN)).toBe(
      "https://o1.ingest.sentry.io/api/42/envelope/?sentry_version=7&sentry_key=publickey",
    );
    expect(envelopeUrl("")).toBeNull();
    expect(envelopeUrl("not a dsn")).toBeNull();
  });

  it("removes tokens and ids", () => {
    const text = scrub(`chat 123456789 token 987654321:${"A".repeat(35)} code 400`);

    expect(text).toBe("chat [number] token [token] code 400");
  });

  it("sends a scrubbed event, and nothing without a DSN", async () => {
    sdkFetch.mockClear();
    await reportError(new TypeError("user 123456789 failed"), "message", "");
    expect(sdkFetch).not.toHaveBeenCalled();

    await reportError(new TypeError("user 123456789 failed"), "message", DSN);
    const body = String(sdkFetch.mock.calls[0]?.[1]?.body);
    expect(body.split("\n")).toHaveLength(3);
    expect(body).toContain('"type":"TypeError","value":"user [number] failed"');
    expect(body).not.toContain("123456789");
  });

  it("swallows a failed send", async () => {
    sdkFetch.mockRejectedValueOnce(new Error("offline"));

    await expect(reportError("x", "message", DSN)).resolves.toBeUndefined();
  });
});

describe("heartbeat", () => {
  const answer = (result: object) =>
    vi.fn((url: string | URL | Request) =>
      Promise.resolve(
        new Response(
          (url as string).includes("getWebhookInfo") ? JSON.stringify({ ok: true, result }) : "OK",
        ),
      ),
    );

  it("judges webhook state", () => {
    expect(isHealthy({ url: "u", pending_update_count: 0 }, 10_000)).toBe(true);
    expect(isHealthy({ url: "u", pending_update_count: 0, last_error_date: 100 }, 10_000)).toBe(
      true,
    );
    expect(isHealthy({ url: "u", pending_update_count: 0, last_error_date: 9_900 }, 10_000)).toBe(
      false,
    );
    expect(isHealthy({ url: "u", pending_update_count: 500 }, 10_000)).toBe(false);
    expect(isHealthy({ url: "", pending_update_count: 0 }, 10_000)).toBe(false);
  });

  it("pings success or /fail", async () => {
    const good = answer({ url: "u", pending_update_count: 0 });
    const bad = answer({ url: "u", pending_update_count: 500 });

    expect(await heartbeat("t", "key", good)).toBe(true);
    expect(await heartbeat("t", "key", bad)).toBe(false);

    expect(good.mock.calls[1]?.[0]).toBe(`https://hc-ping.com/key/${SLUG}?create=1`);
    expect(bad.mock.calls[1]?.[0]).toBe(`https://hc-ping.com/key/${SLUG}/fail?create=1`);
  });

  it("reports /fail when the Bot API cannot be reached, without printing the token", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const request = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new TypeError("https://api.telegram.org/botSECRET/x"))
      .mockResolvedValue(new Response("OK"));

    expect(await heartbeat("SECRET", "key", request)).toBe(false);
    expect(JSON.stringify(error.mock.calls)).not.toContain("SECRET");
    error.mockRestore();
  });
});
