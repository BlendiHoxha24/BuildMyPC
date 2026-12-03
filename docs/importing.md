# Import products and prices

Use **Admin → Import**. Choose what the file contains, download the template, fill it in and
select it. You see the result for every row before anything is saved, and rejected rows can
be downloaded with their reasons.

Import products first: a price is only accepted for a product that already exists. The
database starts with 31 real products (`supabase/products.sql`).

## Products

One CSV per kind of part. `brand` and `name` are required. Add `gtin` (barcode) or `mpn`
(manufacturer's part number) whenever you can, because prices are matched by them.

- Copy specifications from the manufacturer, and put its page in `sourceUrl`.
- Leave a cell empty if the value is unknown. The app then says "Needs verification".
- Write `none` or `0` only when the part is known to have none.

To find out which values a column accepts, open **Admin → Products** and edit a product of
that kind. The sockets and chipsets allowed are listed in `src/catalogue/specs.ts`.

## Prices

| Format               | Where it comes from                            |
| -------------------- | ---------------------------------------------- |
| BuildMyPC template   | Filled in by hand, or by the store             |
| Shopify export       | The store's own product export                 |
| Google Merchant feed | The XML file the store already sends to Google |

Listings are matched by product id, barcode, brand and part number, or an identical name,
in that order. Similar names are never matched. Links must be on the store's own site, and
prices must be in EUR. Prices not checked for 7 days are marked
"Outdated".
