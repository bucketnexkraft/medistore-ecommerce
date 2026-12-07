# Ecommerce sales in the POS ledger

Ecommerce checkout now stores the sale in `invoices` and `invoice_items`. `CustomerOrder` and
`CustomerOrderItem` are storefront adapters over those tables; the existing order API response
fields and order URLs continue to work. POS sales lists, stock-out lists and invoice-based reports
read the same sale rows. `source` distinguishes `pos` and `ecommerce`.

## Lifecycle

| Event | Invoice | Stock and accounting |
| --- | --- | --- |
| COD checkout | `type=sale`, numeric payment status `0` | Consume stock once; write invoice items, sale history and optional stock movement |
| Gateway checkout | `type=draft`, storefront status `pending` | Consume/reserve stock once; keep allocations; exclude from POS sales and resumable POS drafts |
| Gateway success | `type=sale`, numeric payment status `1` | Write sale history and one payment transaction; do not consume stock again |
| Gateway cancellation / initialization exception | Cancel and soft-delete invoice/items | Restore original allocations once and void commission/history |
| Approved item return | Separate POS `return` invoice/items | Restore original allocations once; retain existing customer wallet refund flow |

The shared `SaleStockService` handles ordinary POS and ecommerce product stock consumption.
POS bundle/exchange logic retains its specialized behavior. Ecommerce uses the `ONLINE_STORE`
channel when explicit allocations exist; each consumed batch and channel row is recorded in
`invoice_items.stock_allocations`. The return path restores those exact rows, not just the last batch.

`order_payment_status` preserves the storefront's string status, while `payment_status` retains
the POS numeric contract. Storefront subtotal/quantity fields are synchronized to the POS
`sub_total`, `total`, `qty`, tax and payment fields by the storefront models.
The storefront's `user_id` maps to `invoices.customer_id`; the POS cashier field stays empty for
self-service checkout. Customer order filters and group-purchase queries use that customer key.
Refunds retain the original collection record and record the return separately.

Ecommerce lifecycle changes remain in Orders and its payment/return endpoints. Direct POS
edit/delete/payment/return actions reject ecommerce invoice IDs to prevent bypassing shipping,
commission, gateway and allocation handling. Both invoice list and stock-out endpoints accept
`source=pos` or `source=ecommerce`; their responses include the source. POS return selection
excludes ecommerce sales, whose returns are handled through Orders.

## Deployment

Deploy during a checkout/worker maintenance window. Back up the database, then apply this
migration against the existing current POS schema before reopening the application:

```sh
php artisan migrate --path=database/migrations/2026_09_21_000001_move_ecommerce_sales_to_invoices.php
```

The migration:

- Adds ecommerce metadata to the POS tables and copies legacy orders without changing stock.
- Preserves order IDs/numbers (gateway URLs, reviews, reward/coupon and commission references).
- Allocates new invoice-item IDs and remaps return requests from a snapshot to avoid ID collisions.
- Imports paid transaction records and approved return ledger entries without issuing refunds again.
- Keeps `orders` and `order_items` as archives. Application code no longer writes to those tables.
- Can resume after a failed transactional copy; existing migrated orders are skipped.

Reload any open order screens after migration because legacy item IDs are remapped. Historical
orders only retained their last stock allocation; their missing batch history cannot be reconstructed.
New orders retain all allocations. Historical inventory history is not fabricated during migration.

Automatic `down()` is deliberately rejected: new sales exist only in the common tables. A rollback
after accepting new orders needs a reverse data migration, not a schema-only rollback.

## Verification

Run from the repository root:

```sh
php api/vendor/bin/phpunit --no-configuration --bootstrap api/vendor/autoload.php api/tests/Feature/EcommerceInvoiceFlowTest.php
```

Tests use a private in-memory SQLite database with POS schema definitions from the checked-in
SQL dump (no dump data). They cover common-table records, gateway success/cancellation, repeat
callbacks, batch/channel restoration, shortage rollback, company isolation, migration ID collisions,
returns and POS lifecycle guards. They do not contact a gateway or modify the configured database.

The migration must also be exercised on a staging copy of the deployed MySQL schema before
production rollout, especially where local schema changes differ from the checked-in migrations.
