<?php

use App\Models\CustomerOrder;
use App\Models\CustomerOrderItem;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            if (! Schema::hasColumn('invoices', 'source')) {
                $table->string('source', 20)->default('pos')->index();
            }
            if (! Schema::hasColumn('invoices', 'order_no')) {
                $table->string('order_no', 40)->nullable()->unique();
            }
            if (! Schema::hasColumn('invoices', 'user_shipping_id')) {
                $table->unsignedBigInteger('user_shipping_id')->nullable()->index();
            }
            if (! Schema::hasColumn('invoices', 'order_payment_status')) {
                $table->string('order_payment_status', 40)->nullable()->index();
            }
            if (! Schema::hasColumn('invoices', 'order_status')) {
                $table->string('order_status', 40)->nullable()->index();
            }
            if (! Schema::hasColumn('invoices', 'group_purchase_id')) {
                $table->string('group_purchase_id', 80)->nullable()->index();
            }
            if (! Schema::hasColumn('invoices', 'group_purchase_discount_status')) {
                $table->string('group_purchase_discount_status', 40)->default('none');
            }
            foreach (['subtotal', 'tax_amount', 'tax', 'tax_rate', 'shipping_amount', 'total_amount', 'group_discount_amount', 'coupon_discount_amount', 'payable_amount'] as $column) {
                if (! Schema::hasColumn('invoices', $column)) {
                    $table->decimal($column, 28, 8)->default(0);
                }
            }
            if (! Schema::hasColumn('invoices', 'coupon_code')) {
                $table->string('coupon_code', 120)->nullable();
            }
            if (! Schema::hasColumn('invoices', 'payment_payload')) {
                $table->longText('payment_payload')->nullable();
            }
            if (! Schema::hasColumn('invoices', 'remarks')) {
                $table->text('remarks')->nullable();
            }
            if (! Schema::hasColumn('invoices', 'trx')) {
                $table->string('trx', 40)->nullable()->index();
            }
            if (! Schema::hasColumn('invoices', 'gateway_txn_id')) {
                $table->string('gateway_txn_id', 120)->nullable();
            }
            if (! Schema::hasColumn('invoices', 'placed_at')) {
                $table->timestamp('placed_at')->nullable();
            }
        });

        Schema::table('invoice_items', function (Blueprint $table) {
            if (! Schema::hasColumn('invoice_items', 'order_id')) {
                $table->string('order_id', 80)->nullable()->index();
            }
            if (! Schema::hasColumn('invoice_items', 'legacy_order_item_id')) {
                $table->unsignedBigInteger('legacy_order_item_id')->nullable()->unique();
            }
            foreach (['product_name', 'product_slug', 'brand_name', 'category_name'] as $column) {
                if (! Schema::hasColumn('invoice_items', $column)) {
                    $table->string($column)->nullable();
                }
            }
            if (! Schema::hasColumn('invoice_items', 'product_image')) {
                $table->text('product_image')->nullable();
            }
            foreach (['quantity', 'tax_amount', 'tax', 'line_total'] as $column) {
                if (! Schema::hasColumn('invoice_items', $column)) {
                    $table->decimal($column, 15, 2)->default(0);
                }
            }
            if (! Schema::hasColumn('invoice_items', 'tax_rate')) {
                $table->decimal('tax_rate', 8, 2)->default(0);
            }
            if (! Schema::hasColumn('invoice_items', 'inventory_item_id')) {
                $table->unsignedBigInteger('inventory_item_id')->nullable()->index();
            }
            if (! Schema::hasColumn('invoice_items', 'stock_allocations')) {
                $table->json('stock_allocations')->nullable();
            }
            if (! Schema::hasColumn('invoice_items', 'stock_restored_at')) {
                $table->timestamp('stock_restored_at')->nullable();
            }
        });

        if (! Schema::hasColumn('inventory_histories', 'ecommerce_invoice_item_id')) {
            Schema::table('inventory_histories', fn (Blueprint $table) => $table->unsignedBigInteger('ecommerce_invoice_item_id')->nullable()->index());
        }
        // $this->migrateOrders();
    }

    public function migrateOrders(): void
    {
        // Preserve order IDs so gateway URLs, reviews, commissions and rewards remain valid.
        // The legacy tables remain an archive; application code no longer writes to them.
        DB::transaction(function () {
            DB::table('orders')->orderBy('id')->chunk(200, function ($orders) {
                foreach ($orders as $row) {
                    if (DB::table('invoices')->where('id', $row->id)->where('source', 'ecommerce')->exists()) {
                        continue;
                    }
                    if (strlen($row->id) > 40 || DB::table('invoices')->where('id', $row->id)->exists()) {
                        throw new RuntimeException('Cannot safely migrate ecommerce order ID: '.$row->id);
                    }
                    $order = new CustomerOrder;
                    $order->forceFill((array) $row);
                    $order->syncInvoiceAttributes();
                    DB::table('invoices')->insert($order->getAttributes());

                    $items = DB::table('order_items')->where('order_id', $row->id)->get();
                    $returns = DB::table('order_return_requests')->where('order_id', $row->id)->get();
                    $itemIds = [];
                    foreach ($items as $itemRow) {
                        $item = new CustomerOrderItem;
                        $data = (array) $itemRow;
                        unset($data['id']);
                        $item->forceFill($data);
                        $item->legacy_order_item_id = $itemRow->id;
                        if ($row->order_status === 'cancelled' || $returns->contains(fn ($return) => $return->order_item_id == $itemRow->id && ($return->status ?? null) === 'approved')) {
                            $item->stock_restored_at = $row->updated_at ?? now();
                        }
                        $item->setRelation('order', $order);
                        $item->syncInvoiceAttributes();
                        $itemId = DB::table('invoice_items')->insertGetId($item->getAttributes());
                        $itemIds[$itemRow->id] = $itemId;
                    }
                    // Remap from the snapshot, not in place by old item ID: old and new IDs can overlap.
                    foreach ($returns as $return) {
                        if (isset($itemIds[$return->order_item_id])) {
                            DB::table('order_return_requests')->where('id', $return->id)
                                ->update(['order_item_id' => $itemIds[$return->order_item_id]]);
                            if (($return->status ?? null) === 'approved') {
                                $saleItem = $items->firstWhere('id', $return->order_item_id);
                                $saleItemId = $itemIds[$return->order_item_id];
                                $refund = (float) ($return->refund_amount ?? $saleItem->line_total);
                                $returnedAt = $return->resolved_at ?? $row->updated_at ?? now();
                                $returnInvoiceId = 'ecom-ret-'.$saleItemId;
                                DB::table('invoices')->insert([
                                    'id' => $returnInvoiceId, 'source' => 'ecommerce', 'type' => 'return',
                                    'company_id' => $row->company_id, 'customer_id' => $row->user_id,
                                    'invoice_no' => 'RET-LEGACY-'.$saleItemId, 'original_invoice_id' => $row->id,
                                    'date' => substr((string) $returnedAt, 0, 10), 'qty' => -(float) $saleItem->quantity,
                                    'sub_total' => -$refund, 'total' => -$refund, 'return_amount' => $refund,
                                    'paid_amount' => 0, 'due_amount' => 0, 'payment_status' => 1,
                                    'created_at' => $returnedAt, 'updated_at' => $returnedAt,
                                ]);
                                DB::table('invoice_items')->insert([
                                    'invoice_id' => $returnInvoiceId, 'type' => 'return', 'company_id' => $row->company_id,
                                    'date' => substr((string) $returnedAt, 0, 10), 'product_id' => $saleItem->product_id,
                                    'inventory_id' => $saleItem->inventory_id, 'inventory_item_id' => $saleItem->inventory_item_id,
                                    'original_sale_item_id' => $saleItemId, 'qty' => -(float) $saleItem->quantity,
                                    'unit_price' => $saleItem->unit_price, 'total' => -$refund,
                                    'created_at' => $returnedAt, 'updated_at' => $returnedAt,
                                ]);
                                DB::table('invoice_items')->where('id', $saleItemId)->update(['is_returned' => true]);
                            }
                        }
                    }
                    if ($row->payment_status === 'paid' && (float) $row->total_amount > 0) {
                        DB::table('transactions')->insert([
                            'invoice_id' => $row->id, 'user_id' => null,
                            'amount' => $row->total_amount, 'payment_method' => $row->payment_method,
                            'transaction_date' => $row->placed_at ?? $row->created_at,
                            'created_at' => $row->created_at, 'updated_at' => $row->updated_at,
                        ]);
                    }
                    $returnAmount = $returns->where('status', 'approved')->sum('refund_amount');
                    $type = $row->order_status === 'returned' && $returnAmount > 0 ? 'sale' : $order->type;
                    DB::table('invoices')->where('id', $row->id)->update([
                        'qty' => $items->sum('quantity'),
                        'return_amount' => $returnAmount, 'type' => $type,
                    ]);
                    DB::table('invoice_items')->where('order_id', $row->id)->update(['type' => $type]);
                }
            });
        });
    }

    public function down(): void
    {
        // New orders may exist only in invoices. Never silently discard them on rollback.
        throw new RuntimeException('Ecommerce invoice migration requires a reviewed reverse data migration.');
    }
};
