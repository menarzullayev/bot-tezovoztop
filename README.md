# tezovoztop

A bot on Telegram Serverless (`@TezOvozTopBot`) that probes the platform itself: database, Bot API, outbound
HTTP, error path and CPU. Texts in Uzbek, Russian and English. Measured limits:
[docs/olchovlar.md](docs/olchovlar.md) (Uzbek).

TypeScript in `src/`, built into the files `tgcloud` uploads (`schema.js`, `lib/`, `handlers/`).

## Development

Node 26 and pnpm (the version is pinned in `package.json`).

```bash
pnpm install
git config core.hooksPath .githooks   # blocks direct pushes to main
pnpm check                            # format, lint, typecheck, build, tests
```

## Deploy

```bash
pnpm exec tgcloud login   # once, or set TGCLOUD_TOKEN
pnpm run deploy           # build, then push (`pnpm deploy` without `run` is a different pnpm command)
pnpm exec tgcloud migrate # after a change in src/schema.ts
```

**Never run `tgcloud push` without a build.** The built files are not committed, so on an unbuilt checkout a push
deletes the bot's modules; without a terminal it does not even ask.

Read the list a push prints before confirming. The first deploy of the TypeScript layout removes `lib/limits`,
`lib/probe`, `lib/probes` and `lib/ui` and adds the modules under `lib/`.

`pnpm run status` and `pnpm run run <handler> [args]` build first as well.

## Monitoring

Error reporting to Sentry is the only monitoring. Set `SENTRY_DSN` in the shell that runs `pnpm run deploy`
(`.env` is not read); it is fixed into the build, and without it reporting is off. Only errors a handler throws are
sent: type and a scrubbed message. Probe failures are stored in the database, not reported.

**The heartbeat is off** (decision 0008.15a: on this private repository it would cost about 4,400 Actions minutes
a month). Leave the repository variable `HEARTBEAT_ENABLED` unset. A bot that stops receiving updates raises no
alert: check it with `pnpm exec tgcloud webhook`.

## More

- Rules for contributors and agents: [AGENTS.md](AGENTS.md)
- Platform SDK reference: [docs/tgcloud-sdk.md](docs/tgcloud-sdk.md)
- Decisions: [layout](docs/adr/0001-tgcloud-layout.md), [texts and monitoring](docs/adr/0002-serverless-i18n-monitoring.md)
- Security reports: [SECURITY.md](SECURITY.md)
- License: proprietary, see [LICENSE](LICENSE)
