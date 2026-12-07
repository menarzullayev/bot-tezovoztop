# AGENTS.md

Orientation for AI coding assistants (and humans) working in this project.
This file is auto-loaded by Claude Code, Cursor, and similar tools — keep it short
and true. For the full SDK reference (db, Bot API, fetch), see
[docs/tgcloud-sdk.md](docs/tgcloud-sdk.md).

## What this project is

A **Telegram bot** running on Telegram's serverless platform. You write
TypeScript in `src/` (database schema, layers, update handlers), `pnpm build` turns it
into JavaScript modules, and the platform runs them in a V8 isolate. The `tgcloud` CLI syncs this local project
with the bot's cloud environment — think `wrangler`/`vercel` + `drizzle-kit`.

There is no server to run locally and no `node_modules` to import from at runtime:
the only things available inside a module are the platform SDK and other modules
in this project.

## Rules

- `main` changes only through a pull request with green CI (`git config core.hooksPath .githooks`).
- `pnpm check` must pass before a push. Conventional Commits.
- Never commit secrets or build output.

## Layout

| Path | What it is |
|---|---|
| `src/schema.ts` | Database schema, tables as **named exports**. |
| `src/runtime/handlers/` | Update handlers, **one level only**, named after Bot API update types. |
| `src/` (rest) | L3 layers, see [docs/adr/0001-tgcloud-layout.md](docs/adr/0001-tgcloud-layout.md). |
| `src/i18n/locales/` | Fluent texts, see [docs/adr/0002-serverless-i18n-monitoring.md](docs/adr/0002-serverless-i18n-monitoring.md). |
| `test/`, `types/` | Vitest tests and platform type declarations. |
| `schema.js`, `lib/`, `handlers/` | **Build output** of `pnpm build`: what gets deployed. Never edit or commit. |
| `.tgcloud/` | CLI state. **Never edit or read from here.** |

Deploy with `pnpm run deploy` (build, then push). **Never run a bare `tgcloud push`**: on an unbuilt
checkout it deletes the bot's modules.

## Module system — the rules that bite

- **Import by bare module name, never a relative path or file extension.**
  The platform resolves modules by their name in the module space, not by the
  filesystem.
  - ✅ `import { users } from 'schema'`
  - ✅ `import { addItem } from 'lib/cart'`
  - ✅ `import { db, api, fetch } from 'sdk'` / `import { eq, sql } from 'sdk/db'`
  - ❌ `import { users } from './schema'` or `'../schema'` → **won't compile**
  - ❌ `import x from 'lib/cart.js'` → drop the `.js`
- **No filesystem, no npm packages** at runtime. Only `sdk` (and its submodules
  like `sdk/db`) and your own project modules exist.
- A handler module's `export default` is what the platform invokes, with the
  update's **payload** as the first argument — for `handlers/message` that's the
  `Message` (i.e. `update.message`), for `handlers/callback_query` the
  `CallbackQuery`, and so on. The full `Update` (with `update_id`) is on the
  second argument: `ctx.update`.

## Platform SDK (`import … from 'sdk'`)

- **`db`** — the database (query builder + schema DSL). Full API: [docs/tgcloud-sdk.md](docs/tgcloud-sdk.md).
- **`api`** — the Telegram Bot API. `api.<method>({...})` (e.g. `api.sendMessage`,
  `api.getMe`) returns the **unwrapped** result and **throws `BotApiError`** on
  failure (`import { BotApiError } from 'sdk'`; it has `.code`/`.description`/`.parameters`).
- **`fetch`** — outbound HTTP, web-`fetch`-like (`res.status/ok`, `res.json()`,
  `res.text()`, streaming via `for await`, redirects followed).

## Database — the rules that bite

Full API in [docs/tgcloud-sdk.md](docs/tgcloud-sdk.md). The non-obvious parts:

- **Every DB call is async — always `await`.** `.all()`, `.get()`, `.values()`,
  `.run()`, `db.$count()` and the raw `db.run/all/get` all return Promises.
- **No foreign keys.** `.references()` and `foreignKey()` **throw at declaration**
  — the runtime runs with FKs off, so they'd be silently inert. Enforce integrity
  in application code (delete children before parents, etc.).
- **Drops happen only via `.deprecated('reason')`** on a column/table/index.
  Deleting the declaration does *not* drop anything.
- **Type changes aren't automatic** — do them by hand with `db.run(...)`.

## Deploy & migrate workflow

Deploying never touches the database. Schema sync is a separate, explicit step.
Use the package scripts, which build first:

```
pnpm run status                 # what changed locally vs the cloud
pnpm run deploy                 # build, then push (never a bare `tgcloud push`)
pnpm run run <handler> [args]   # execute a handler server-side
pnpm exec tgcloud migrate       # apply schema changes to the database (interactive)
pnpm exec tgcloud login         # link this project to a bot
pnpm exec tgcloud webhook       # show the bot's webhook and whether it matches your handlers
```

`tgcloud pull` writes into the build output, which the next build erases: port changes into `src/`.

After you change `schema.js`, `push` reports what the DB *would* change but applies
nothing — run `pnpm exec tgcloud migrate` to actually apply it.

The platform manages the bot's webhook for you, derived from your deployed
`handlers/*`, and refreshes it on a push. If it ever drifts — e.g. someone called
`setWebhook` with the raw bot token — `pnpm exec tgcloud webhook` shows the mismatch and
`pnpm exec tgcloud webhook sync` repairs it.
