# 0001: L3 inside `lib/`, plain JavaScript

Date: 2026-12-08. Status: accepted. Platform exception to decisions 0007.3, 0007.14 and 0008.9.

## Context
`tgcloud` uploads only `schema.js`, `lib/**/*.js` and `handlers/*.js`; `lib/` may nest, `handlers/` may not.
Modules import each other by bare name. There are no npm packages at runtime. A full `tgcloud push` deletes
cloud modules that are missing locally.

## Decision
- No `src/` and no build step: `lib/` is the deployable source root.
- JavaScript with JSDoc types, checked by TypeScript 6 strict (`checkJs`).
- Layers:

| Path | Layer |
|---|---|
| `handlers/` | entry points (runtime and bot presentation) |
| `lib/presentation/bot/` | texts and keyboards |
| `lib/modules/<feature>/domain/` | pure logic |
| `lib/modules/<feature>/application/` | use cases; get their ports as arguments |
| `lib/modules/<feature>/infrastructure/` | table queries |
| `lib/infrastructure/container.js` | composition root |

ESLint forbids `sdk`, `schema` and adapter imports in `domain/` and `application/`.

## Consequences
The first push after this change creates the new modules and deletes `lib/limits`, `lib/probe`, `lib/probes`
and `lib/ui`. Review the list that `tgcloud push` prints before confirming. Nested module names are accepted by
the CLI; the server side is not verified until that push.
