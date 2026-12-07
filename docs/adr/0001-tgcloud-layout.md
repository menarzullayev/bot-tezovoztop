# 0001: TypeScript L3 in `src/`, built into the tgcloud layout

Date: 2026-12-08. Status: accepted (decision 0008.14).

## Context
`tgcloud` uploads only `schema.js`, `lib/**/*.js` and `handlers/*.js`; `lib/` may nest, `handlers/` may not.
Modules import each other by bare name. There are no npm packages at runtime.

## Decision
Sources are TypeScript in `src/`. `pnpm build` compiles them with `tsc` and places the output:

| Source | Deployed as | Layer |
|---|---|---|
| `src/schema.ts` | `schema.js` | tables |
| `src/runtime/handlers/` | `handlers/` | entry points |
| `src/<rest>` | `lib/<rest>` | `presentation/`, `modules/<feature>/{domain,application,infrastructure}`, `infrastructure/` |

Sources import by the deployed name (`lib/presentation/bot/ui`, `schema`), which `tsc` keeps as written.
Application code receives its ports; `src/infrastructure/container.ts` wires them. The output is not committed.

## Consequences
- **Use `pnpm run deploy`, never a bare `tgcloud push`.** On a checkout that was not built, `lib/` and
  `handlers/` are missing and a full push deletes the bot's modules (without a terminal it does not even ask).
  A stale build pushes old code.
- `tgcloud pull` writes into the build output, which the next build erases; port such changes into `src/`.
- The first deploy replaces `lib/limits`, `lib/probe`, `lib/probes` and `lib/ui` with the new modules.
  Nested module names are accepted by the CLI; the server side is not verified until then.
