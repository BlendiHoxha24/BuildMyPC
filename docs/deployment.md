# Deploy

The app is a static site. `vercel.json` and `netlify.toml` set the build, page routing and
security headers; a test keeps their headers the same. Neither has been deployed yet.

1. Import the repository in Vercel or Netlify.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then deploy. Without them
   the public site runs in demo mode.

If Supabase uses a custom domain, replace `https://*.supabase.co` in the
Content-Security-Policy of both files. Otherwise the browser blocks the database.

## Checklist

- [ ] Everything in [setup.md](setup.md) is done, with the real site address
- [ ] `npm run check` and `npm run test:e2e` pass
- [ ] Real products and prices are imported, and no samples are in the database
- [ ] On the live site: register, confirm the email, save a build, sign out and back in
- [ ] On the live site: a second account cannot open the first one's builds
- [ ] On the live site: reset a password, ask the assistant a question, download a PDF
- [ ] Supabase's security advisor shows no errors, and backups are on
- [ ] A spending limit is set for the Claude API
- [ ] A native speaker has read the Albanian text
- [ ] A privacy notice exists. The app stores emails, builds and conversations, and sends
      questions to the AI provider
- [ ] The stores listed know about the site and how their prices are collected
