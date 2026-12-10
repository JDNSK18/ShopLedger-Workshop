# ShopLedger

A Node.js and Express workshop project for point-of-sale billing, inventory, GST invoices, and customer credit (Khata).

## Run locally

```sh
npm install
npm start
```

Open http://localhost:3000. The demo starts with a product catalog and an empty ledger. The admin export route is enabled when SHOPLEDGER_ADMIN_KEY is set.

## Workshop tickets

- Inventory and cancellation: checkout accepts the exact sellable quantity, totals repeated product lines, and restores physical stock once on cancellation.
- GST invoices: reproduced and covered by characterization tests. The fix remains pending.
- Order dates and Khata settlements: reproduced and covered by characterization tests. The fixes remain pending.

Run all tests with `node --test`. See the [architecture diagram](docs/architecture.svg) for the module map and order flow.

## Workshop documentation

- [Workshop handover report (PDF)](docs/workshop-handover.pdf)
- [Build with Codex certificate of completion](docs/certificate-of-completion.png)
