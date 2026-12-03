# BuildMyPC

Choose compatible PC parts for your budget and compare prices across stores in Kosovo.
BuildMyPC does not sell anything; it links to the stores that do.

**Live site:** https://buildmypc-ks.netlify.app

- A questionnaire, then one suggested part at a time, with a running total
- 15 compatibility checks made by fixed rules, never by AI
- Component catalogue with filters, comparison and store prices
- Saved builds, shared links, printing and PDF export
- An AI assistant that can suggest parts but not choose them
- An admin area for products, stores, prices and file imports
- English and Albanian

## Run it

Requires Node.js 22.22+, 24 or 26+.

```sh
npm install
npm run dev
```

Open http://localhost:5173. Nothing else is needed: without a database the app runs in
**demo mode**. It shows real products without prices, and invented ones with prices that are
labelled as samples. Builds stay in the browser, anyone can open `/admin`, and there are no accounts or AI chat.

To connect a database, accounts and the assistant, follow [docs/setup.md](docs/setup.md).

## Commands

| Command                   | Purpose                              |
| ------------------------- | ------------------------------------ |
| `npm run dev`             | Start the dev server                 |
| `npm run check`           | Lint, format check, tests and build  |
| `npm test`                | Unit and integration tests           |
| `npm run test:e2e`        | Browser tests (needs Microsoft Edge) |
| `npm run build`           | Type-check and build to `dist/`      |
| `npm run build:functions` | Bundle the AI assistant for Supabase |

## Documentation

| Guide                                                    | Covers                                     |
| -------------------------------------------------------- | ------------------------------------------ |
| [docs/setup.md](docs/setup.md)                           | Supabase, the AI provider, the first admin |
| [docs/deployment.md](docs/deployment.md)                 | Netlify and the launch checklist           |
| [docs/database.md](docs/database.md)                     | Tables, access rules and changing them     |
| [docs/importing.md](docs/importing.md)                   | Products and prices from files             |
| [docs/store-integrations.md](docs/store-integrations.md) | What is known about each store             |
| [docs/testing.md](docs/testing.md)                       | What the tests cover, and what they do not |
| [CLAUDE.md](CLAUDE.md)                                   | Architecture and conventions               |
