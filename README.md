# BuildMyPC

Choose compatible PC parts for your budget and compare prices across stores in Kosovo.
BuildMyPC does not sell anything; it links to the stores that do.

The project is in early development. You can answer the questionnaire and put together a
build with compatibility checks and a running total. All parts, specifications and prices
are invented sample data, and a build is lost when the page reloads.

## Setup

Requires Node.js 22.22+, 24 or 26+.

```sh
npm install
npm run dev
```

Open http://localhost:5173. No environment variables are needed yet. When Supabase is
added, copy `.env.example` to `.env.local` and fill it in.

## Commands

| Command           | Purpose                             |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the dev server                |
| `npm run build`   | Type-check and build to `dist/`     |
| `npm run preview` | Serve the production build          |
| `npm test`        | Run the tests                       |
| `npm run lint`    | Run ESLint                          |
| `npm run format`  | Format with Prettier                |
| `npm run check`   | Lint, format check, tests and build |

## Stack

React, Vite, TypeScript, Tailwind CSS, React Router, Zustand, TanStack Query, Supabase,
Zod, Vitest and React Testing Library.

Architecture and conventions are documented in [CLAUDE.md](CLAUDE.md).
