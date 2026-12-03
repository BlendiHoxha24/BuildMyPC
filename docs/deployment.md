# Deploy

The site is on Netlify, connected to the GitHub repository. Every push to `main` is built and
published. `netlify.toml` sets the build, page routing and security headers.

To connect the database, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` under
**Project configuration → Environment variables**, then redeploy. Without them the public site
runs in demo mode.

If Supabase uses a custom domain, replace `https://*.supabase.co` in the
Content-Security-Policy. Otherwise the browser blocks the database.

## Checklist

- [ ] Everything in [setup.md](setup.md) is done, with the real site address
- [ ] `npm run check` and `npm run test:e2e` pass
- [ ] Store prices are imported, and no samples are in the database
- [ ] On the live site: register, confirm the email, save a build, sign out and back in
- [ ] On the live site: a second account cannot open the first one's builds
- [ ] On the live site: reset a password, ask the assistant a question, download a PDF
- [ ] Supabase's security advisor shows no errors, and backups are on
- [ ] The Gemini project has no billing, or has a spending limit
- [ ] A native speaker has read the Albanian text
- [ ] The privacy policy and terms have had a legal review, and offer a private contact
- [ ] The stores listed know about the site and how their prices are collected
