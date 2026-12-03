# Database

Migrations are in `supabase/migrations`: tables, then access rules, then functions. After
they have been applied to a real project, never edit them; add a new file instead.

| Table                                         | Holds                                   | Who can read it      |
| --------------------------------------------- | --------------------------------------- | -------------------- |
| `categories`, `stores`                        | Kinds of part, shops                    | Everyone             |
| `products`, `product_offers`, `price_history` | Exact models, store prices, past prices | Everyone, not drafts |
| `profiles`                                    | Display name and role                   | Its owner            |
| `builds`, `build_items`, `ai_conversations`   | Saved builds                            | Their owner          |
| `import_runs`, `audit_log`                    | Imports and changes                     | Administrators       |
| `assistant_usage`                             | Questions asked, for the hourly limit   | Nobody               |

- The app calls SQL functions only. Row Level Security applies inside them and to direct
  table access alike.
- Administrators edit the catalogue but cannot read other people's builds.
- A shared link shows a build's name, budget and parts, and nothing else. Turning sharing
  off makes the link useless.
- A product used in a saved build cannot be deleted. Set it to draft instead.
