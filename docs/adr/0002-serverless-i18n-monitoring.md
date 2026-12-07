# 0002: Texts and monitoring on Telegram Serverless

Date: 2026-12-08. Status: accepted (decisions 0008.15, 0008.15a).

**The heartbeat is off** (0008.15a, Actions minutes on a private repository): `HEARTBEAT_ENABLED` stays unset and
Sentry is the only monitoring, an exception to 0008.11c. The workflow is kept for a later change of that decision.

The platform has no npm packages, timers, long-running process or environment variables.

| Standard | Here |
|---|---|
| Fluent | `src/i18n/locales/{uz,ru,en}/*.ftl`, compiled to `messages_generated.ts` on install and build; text and `{ $variable }` only |
| Heartbeat | `.github/workflows/heartbeat.yml`, every 10 minutes: `getWebhookInfo`, then Healthchecks.io slug `tezovoztop-bot` (or `/fail`) |
| Error tracking | Errors a handler throws go to the Sentry envelope API by `fetch`: type and scrubbed message only |
| sops | Not wired: the shared age public key is not provided yet |

## Turning monitoring on
- Heartbeat: repository secrets `BOT_TOKEN`, `HC_PING_KEY`; variable `HEARTBEAT_ENABLED=true`. Set the check's
  period to 10 minutes in Healthchecks.io (a check created by its first ping defaults to a day). On a private
  repository every run is billed as a minute, about 4,400 a month.
- Sentry: set `SENTRY_DSN` in the shell that runs `pnpm run deploy`. It is fixed into the build; without it
  reporting is off.

## Consequences
Probe failures are caught and stored by design, so they are not reported. Language comes from the sender's
`language_code`: `ru`, `en`, otherwise `uz`.
