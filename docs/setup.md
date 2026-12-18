# Set up the database and assistant

You need a [Supabase](https://supabase.com) project and, for the AI assistant, a free API key
from [Google AI Studio](https://aistudio.google.com/apikey).

## 1. Database

```sh
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push --include-seed
```

This creates the tables, access rules and five real stores and 31 real products. It adds no prices.

## 2. The app

Copy `.env.example` to `.env.local` and fill in both values from the Supabase project's
API settings. Use the **publishable** key, never a secret or `service_role` key: everything
in this file ends up in the browser. Restart `npm run dev`.

## 3. Accounts

In the Supabase dashboard, under **Authentication → URL Configuration**:

- set the site URL to your site's address
- add `<site>/builds` and `<site>/password` as redirect URLs, also for
  `http://localhost:5173` if you develop against this project

Set the minimum password length to 8. Before launch, connect your own email (SMTP) service,
because Supabase's built-in one is limited and meant for testing.

## 4. First administrator

Create an account in the app, then run this in the Supabase SQL editor:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

Nobody can become an administrator from within the app.

## 5. AI assistant (optional)

```sh
npx supabase secrets set GEMINI_API_KEY=<your-key>
npm run build:functions
npx supabase functions deploy assistant
```

Without it, the rule-based suggestions still work. To use another Gemini model, set the
`ASSISTANT_MODEL` secret; the default is in `src/assistant/handler.ts`. Each user can ask
40 questions an hour. The assistant
receives the person's answers, chosen parts and messages, but not their account details.

The default model, `gemini-3.5-flash-lite`, was free to use on 11 December 2026. It answers in a few
seconds; `gemini-3.8-flash` was often overloaded on the free tier and ran out of its small allowance. Google's free tier has
conditions: the assistant may not be offered to people under 18 or in the European Economic
Area, Switzerland or the United Kingdom, and Google may use what is sent. The app asks people
to confirm this first. To drop those limits, use a paid key and change that text.

## All settings

| Name                            | Where                  | Needed for   |
| ------------------------------- | ---------------------- | ------------ |
| `VITE_SUPABASE_URL`             | `.env.local`, web host | Database     |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local`, web host | Database     |
| `GEMINI_API_KEY`                | Supabase secrets only  | AI assistant |
| `ASSISTANT_MODEL`               | Supabase secrets       | Optional     |
