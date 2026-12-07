/** Errors to Sentry through the envelope API: the platform cannot load the SDK. */
import { fetch } from "sdk";

import { SENTRY_DSN } from "lib/config_generated";

/** Tokens and long numbers (user, chat and phone ids) never leave the bot. */
export function scrub(text: string): string {
  return text
    .replace(/(app)?\d{5,}:[A-Za-z0-9_-]{20,}/g, "[token]")
    .replace(/\d{5,}/g, "[number]")
    .slice(0, 500);
}

export function envelopeUrl(dsn: string): string | null {
  const match = /^(https?):\/\/([^:@/]+)(?::[^@/]*)?@([^/]+)((?:\/[^/]+)*)\/(\d+)$/.exec(dsn);
  if (!match) return null;
  const [, scheme, key, host, path, project] = match;
  return `${scheme}://${host}${path}/api/${project}/envelope/?sentry_version=7&sentry_key=${key}`;
}

/** Only the error type and a scrubbed message are sent: never the update. */
export async function reportError(
  error: unknown,
  handler: string,
  dsn: string = SENTRY_DSN,
): Promise<void> {
  const url = envelopeUrl(dsn);
  if (!url) return;
  const id = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  const event = {
    event_id: id,
    timestamp: Date.now() / 1000,
    platform: "javascript",
    level: "error",
    tags: { handler },
    exception: {
      values: [
        {
          type: error instanceof Error ? error.name : "Error",
          value: scrub(error instanceof Error ? error.message : String(error)),
        },
      ],
    },
  };
  const body = [{ event_id: id }, { type: "event" }, event]
    .map((line) => JSON.stringify(line))
    .join("\n");
  try {
    await fetch(url, { method: "POST", body });
  } catch {
    // Reporting must not replace the handler's own error.
  }
}
