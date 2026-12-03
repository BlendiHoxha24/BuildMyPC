# BuildMyPC

AI-assisted PC configuration for the Kosovo market. Users set a budget, get one
part suggestion at a time, and leave with a compatible parts list, store prices
and external links.

## Product rules

- **Not e-commerce.** No cart, checkout, payments, orders or selling. Purchases happen on the stores' own sites.
- **The AI never decides compatibility.** It suggests; deterministic code in `src/compatibility` decides.
- A missing or unverifiable specification yields **"Needs verification"**, never "compatible".
- All prices are in EUR.
- Never invent store APIs, products, prices, stock or integrations. Invented data lives in `catalogue/demoData.ts` and `catalogue/demoProducts.ts`, and must be labelled as sample data wherever it is shown.
- No scraping before checking a store's terms and technical restrictions. Offers come from CSV import or manual curation first.

## Status

Work proceeds in phases. **Propose the next phase and wait for approval before starting it.**

Done: the foundation (Phase 1), and the compatibility engine, builder state,
questionnaire and builder at `/build` (Phase 2). The builder runs on demo data and
keeps its state in memory only, so a reload clears it. `/components` is a placeholder.
Not built yet: AI, real catalogue and stores, database, authentication, saved builds,
PDF export.

## Commands

| Command             | Purpose                             |
| ------------------- | ----------------------------------- |
| `npm run dev`       | Dev server                          |
| `npm run check`     | Lint, format check, tests and build |
| `npm test`          | Tests once (`test:watch` to watch)  |
| `npm run typecheck` | Types only                          |
| `npm run format`    | Apply Prettier                      |

Run `npm run check` before calling work finished. To run one test file:
`npm test -- src/catalogue/catalogue.test.ts`.

## Structure

| Path in `src/`        | Responsibility                                                                 |
| --------------------- | ------------------------------------------------------------------------------ |
| `app/`                | Providers and route table                                                      |
| `pages/`              | One component per route; composition only                                      |
| `components/`         | `ui/` reusable, `layout/` app shell, `board/` parts board, `home/`, `builder/` |
| `hooks/`, `context/`  | Shared hooks and React context                                                 |
| `state/`              | Zustand stores and the pure functions that derive from them                    |
| `services/api/`       | TanStack Query client, Supabase client and data access                         |
| `services/ai/`        | Client for the AI Edge Function (empty)                                        |
| `catalogue/`          | Product, specification, store and offer schemas, and price logic               |
| `store-integrations/` | One adapter per shop, each producing validated offers (empty)                  |
| `compatibility/`      | Compatibility rules. Pure TypeScript: no React, network or AI                  |
| `i18n/`               | UI text                                                                        |
| `config/`             | Validated environment variables                                                |
| `types/`, `utils/`    | Shared types and pure helpers                                                  |
| `tests/`              | Test setup and cross-module tests; unit tests sit beside the code              |

Products are canonical and separate from offers. An offer links one product to one
store, with its price, availability, URL and last-checked time.

## Compatibility engine

- `checkBuild(specs)` in `engine.ts` runs every check in `checks.ts`. Rules live in `rules/`.
- A rule returns a status, a reason code and the values behind it. The wording is in `i18n/enCompatibility.ts`, and `utils/explain.ts` joins the two.
- Specifications are optional. Absent means unknown; `0` or `[]` means known to have none. Never fill in a guess.
- A known violation is "incompatible" even if other data is missing. "Compatible" needs all the data.
- Compared specifications are enums. Add new sockets, chipsets and series to `catalogue/specs.ts`.
- The power estimate is a guideline (75 W for other parts, 30% headroom). Never present it as a guarantee of stability.

## Conventions

- Strict TypeScript, no `any`. Import from `src` with `@/`.
- Keep business logic out of components; put it in a pure, tested function.
- Zustand holds builder state, TanStack Query holds server data. The exception is a chosen part, which is stored with its price at that moment.
- Validate external and user-provided data with Zod, and infer types from the schema.
- All UI text goes in `src/i18n/en.ts`, read through `useLocale()`. To add Albanian, create `sq.ts` typed as `Messages` and provide it through `LocaleContext`.
- Each page renders its own `<title>`.
- Adding a compatibility check means adding its text in `enCompatibility.ts`, cases in `rules.test.ts` and, for a new pair of parts, a trace in `components/board/boardLayout.ts`. Types and tests enforce all three.

## Design

- Tokens are in `src/styles/index.css`: solder-mask green (`board`), contact gold (`contact`), aluminium grey. Use tokens, not raw hex values.
- One typeface, Archivo; headings use its wider width.
- The circuit board is the one bold element. Keep everything around it quiet.
- Never signal status by colour alone. Keep touch targets at least 44px and focus visible.

## Security

- Every `VITE_` variable is public. Supabase secret/service-role keys and AI provider keys belong only in Edge Function secrets.
- Saved configurations need Row Level Security policies in the same migration that creates the table.
- Never commit `.env` files other than `.env.example`.

## Gotchas

- TypeScript stays on 6.0.x until `typescript-eslint` supports 7.
- Run tests through the npm scripts, not `npx vitest`. `scripts/vitest.mjs` works around a Windows drive-letter casing failure.
