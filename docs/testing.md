# Testing

| Command            | Covers                                                              |
| ------------------ | ------------------------------------------------------------------- |
| `npm test`         | Rules, imports, pages, the database and the assistant               |
| `npm run test:e2e` | The built app in Microsoft Edge at desktop, tablet and mobile sizes |

Database tests run the real migrations on real Postgres inside Node (PGlite), reached
through the real Supabase client. `supabase/emulator` stands in for Supabase's servers, and
for the Gemini API it returns scripted replies. Never deploy the emulator.

The browser tests serve the production build with the security headers from `netlify.toml`,
and fail on any browser error. They start their own servers on ports 4301 to 4303.

To run the demo tests on the published site, set its address: `E2E_SITE=https://buildmypc-ks.netlify.app npx playwright test demo`.

**Not covered:** a hosted Supabase project (including emails and token checks), the quality
of real Gemini answers, and real store files. The checklist in
[deployment.md](deployment.md) covers the first two by hand.
