# ShopLedger repository guide

ShopLedger is a Node.js and Express point-of-sale app with inventory, khata (customer credit), and GST invoicing. It serves a plain HTML, CSS, and JavaScript interface from `public/`.

## Code map

- `server.js` serves `public/`, mounts the four routers at `/api`, and handles `GET /orders/:id/invoice`.
- `routes/` handles products and coupons, orders, customers and settlements, and reporting, including cart pricing previews.
- `lib/` implements pricing, coupons, GST, inventory, orders, khata, invoices, reporting, date handling, and storage.
- `config.js` holds shop settings, GST slabs, and coupon rules.
- `data/db.json` is the application data file. Order and settlement requests rewrite it through `lib/store.js`. Use isolated data for checks that create or modify records.
- `docs/architecture.svg` maps the modules and order placement flow.

## Development checks

- Run `node --test test/invoice.test.js` with a Node.js version that supports `node:test`. The test file imports calculation modules directly. The `npm test` entry is a placeholder that exits with an error.
- `npm start` starts the server on `PORT` or port `3000` when dependencies are installed.

## Billing behavior

- `routes/orders.js` and the preview handler in `routes/reports.js` call `lib/pricing.js`. Checkout applies coupon rules from `lib/coupons.js`, allocates discounts across lines, and uses `lib/tax.js` for GST rates.
- `lib/invoice.js` independently recalculates the printable figures using different GST and coupon rules. `lib/reports.js` compares these figures with stored orders, and the invoice tests characterize the existing differences. When changing billing behavior, check both calculation paths and reconciliation.
