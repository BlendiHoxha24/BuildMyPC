# Stores

Checked on 3 December 2026. **No store is connected automatically.** We found no public API
or product feed, and no store has given permission to collect its prices. Prices arrive as
files from the store or from an administrator ([importing.md](importing.md)).

| Store     | Sells components | Export to ask for (assumed) | Notes                                 |
| --------- | ---------------- | --------------------------- | ------------------------------------- |
| Gjirafa50 | Yes              | Google Merchant feed        | Terms forbid bots and copying         |
| Buton     | Yes              | Google Merchant feed        |                                       |
| EGS       | Yes              | Shopify export              | Bot check, not bypassed               |
| BetaTech  | Yes              | Shopify export              | Bot check, not bypassed               |
| Star Tech | Yes              | BuildMyPC template          | Terms forbid reuse without permission |

Foleja, Point Computers and Aztech are not listed, because we could not confirm that they
sell components. The Shopify and Google readers were tested on made-up files only.

## Add a store

Create it under **Admin → Stores**. It accepts every file format. If it needs a format of its
own, add a reader in `src/store-integrations/formats.ts` and name it in `stores.ts`.

Before automating anything, get the store's written permission and check its terms and
`robots.txt`. Put the automatic download behind the same import, so that matching and
validation still apply.
