/** Check the bot through the Bot API and ping Healthchecks.io. Run by the heartbeat workflow. */
import { pathToFileURL } from "node:url";

export const SLUG = "tezovoztop-bot";

export interface WebhookInfo {
  url: string;
  pending_update_count: number;
  last_error_date?: number;
}

export function isHealthy(info: WebhookInfo, nowSeconds: number): boolean {
  const recentError = info.last_error_date !== undefined && nowSeconds - info.last_error_date < 900;
  return info.url !== "" && !recentError && info.pending_update_count < 100;
}

export async function heartbeat(
  token: string,
  pingKey: string,
  request: typeof fetch = fetch,
): Promise<boolean> {
  let healthy = false;
  try {
    const response = await request(`https://api.telegram.org/bot${token}/getWebhookInfo`, {
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await response.json()) as { ok: boolean; result?: WebhookInfo };
    healthy = body.ok && body.result !== undefined && isHealthy(body.result, Date.now() / 1000);
  } catch (error) {
    // The URL holds the token: print the error name only.
    console.error("check failed:", error instanceof Error ? error.name : "unknown");
  }
  const ping = `https://hc-ping.com/${pingKey}/${SLUG}${healthy ? "" : "/fail"}?create=1`;
  const response = await request(ping, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`ping failed with status ${response.status}`);
  return healthy;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { BOT_TOKEN, HC_PING_KEY } = process.env;
  if (!BOT_TOKEN || !HC_PING_KEY) {
    console.log("BOT_TOKEN or HC_PING_KEY is not set: monitoring is off.");
  } else {
    const healthy = await heartbeat(BOT_TOKEN, HC_PING_KEY);
    console.log(healthy ? "healthy" : "unhealthy");
  }
}
