# 0002: Fluent compiled to JavaScript; no heartbeat or Sentry

Date: 2026-12-08. Status: the owner agreed to this variant for rollout PR3. Platform exception to decisions
0007.15, 0007.16, 0008.11c and 0008.11e; recording it in those decisions is up to the orchestrator.

## Context
Telegram Serverless deploys only `.js`, has no npm packages, no `setTimeout`, no background work and no
long-running process (`docs/olchovlar.md`). No way to give a module environment variables is documented.

## Decision
- `.ftl` files in `i18n/locales/{uz,ru,en}/` stay the source. `pnpm i18n` compiles them into
  `lib/i18n/messages.js`, which is committed, so `tgcloud push` needs no build step. A test fails when it is stale.
- Language comes from the sender's `language_code`: `ru`, `en`, otherwise `uz`.
- Only text and `{ $variables }` are supported; the compiler refuses anything else.
- No heartbeat and no Sentry: a 60 s ping needs a running process, and `HC_PING_KEY` / `SENTRY_DSN` have no way in.

## Consequences
Faults are not alerted. They are visible only in `tgcloud run` output and `tgcloud webhook`.
`@grammyjs/i18n` is not used. sops is not wired: the shared age public key is not provided yet
(`.sops.yaml.example`), and this bot keeps no secret in the repository.
