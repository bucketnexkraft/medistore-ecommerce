<?php

namespace Tests\Feature;

use App\Models\CustomerOrder;
use App\Models\CustomerOrderItem;
use App\Models\InventoryItem;
use App\Models\Invoice;
use App\Models\StockMovement;
use App\Services\Api\CommissionSubscriptionService;
use App\Services\Api\CustomerOrderService;
use App\Services\Api\InvoiceService;
use App\Services\CompanySmsService;
use App\Services\EcommerceSaleService;
use App\Services\SaleStockService;
use App\Services\StockMovementService;
use Illuminate\Container\Container;
use Illuminate\Contracts\Validation\Factory;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Events\Dispatcher;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\MessageBag;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\TestCase;

class EcommerceInvoiceFlowTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $container = new Container;
        Container::setInstance($container);
        $capsule = new Manager($container);
        $capsule->addConnection(['driver' => 'sqlite', 'database' => ':memory:']);
        $capsule->setEventDispatcher(new Dispatcher($container));
        $capsule->setAsGlobal();
        $capsule->bootEloquent();
        $container->instance('db', $capsule->getDatabaseManager());
        $container->bind('db.schema', fn () => $capsule->schema());
        Facade::clearResolvedInstances();
        Facade::setFacadeApplication($container);
        Model::clearBootedModels();
        Auth::swap(new class
        {
            public function check()
            {
                return false;
            }

            public function id()
            {
                return null;
            }

            public function user()
            {
                return null;
            }
        });
        $container->instance(StockMovementService::class, new class extends StockMovementService
        {
            public array $records = [];

            public function record(array $data): ?StockMovement
            {
                $this->records[] = $data;

                return null;
            }
        });
        $container->instance(CompanySmsService::class, new class extends CompanySmsService
        {
            public function sendOrderConfirmation(CustomerOrder $order): bool
            {
                return true;
            }
        });
        $container->instance(CommissionSubscriptionService::class, new class extends CommissionSubscriptionService
        {
            public function voidChargesForOrder(string $orderId, string $reason = 'Order was cancelled or reversed.'): void {}
        });

        // Reuse the checked-in POS schema (definitions only, never its data) in an isolated SQLite DB.
        $sql = file_get_contents(dirname(__DIR__, 3).'/database_latest.sql');
        foreach (['invoices', 'invoice_items', 'inventory', 'inventory_items', 'inventory_histories', 'sales_channels', 'transactions', 'company', 'user_shipping', 'discount_history'] as $table) {
            preg_match('/CREATE TABLE `'.preg_quote($table, '/').'` \((.*?)\) ENGINE=/s', $sql, $match);
            self::assertNotEmpty($match, 'Missing schema for '.$table);
            Schema::create($table, function (Blueprint $blueprint) use ($match, $table) {
                foreach (explode("\n", $match[1]) as $line) {
                    if (! preg_match('/^\s*`([^`]+)`\s+(\w+)/', $line, $column)) {
                        continue;
                    }
                    $name = $column[1];
                    if ($name === 'id' && in_array($table, ['invoice_items', 'inventory', 'inventory_items', 'inventory_histories', 'transactions'])) {
                        $blueprint->increments('id');

                        continue;
                    }
                    if (preg_match('/enum\(([^)]+)\)/', $line, $enum)) {
                        $definition = $blueprint->enum($name, array_map(fn ($value) => trim($value, "'"), explode(',', $enum[1])));
                    } else {
                        $definition = in_array(strtolower($column[2]), ['int', 'bigint', 'tinyint', 'decimal', 'double', 'float'])
                            ? $blueprint->double($name) : $blueprint->text($name);
                    }
                    $definition->nullable();
                    if ($name === 'id') {
                        $definition->primary();
                    }
                }
            });
        }
        foreach (['2026_06_29_120100_create_orders_table.php', '2026_06_29_120200_create_order_items_table.php'] as $file) {
            (require dirname(__DIR__, 2).'/database/migrations/'.$file)->up();
        }
        Schema::create('order_return_requests', function (Blueprint $table) {
            $table->increments('id');
            $table->string('order_id');
            $table->unsignedBigInteger('order_item_id');
            $table->string('status')->nullable();
            $table->decimal('refund_amount', 15, 2)->nullable();
        });
        (require dirname(__DIR__, 2).'/database/migrations/2026_09_21_000001_move_ecommerce_sales_to_invoices.php')->up();
        (require dirname(__DIR__, 2).'/database/migrations/2026_10_04_130000_add_order_confirmation_and_nullable_payment_cashier.php')->up();
    }

    private function order(string $status = 'processing'): CustomerOrder
    {
        return CustomerOrder::create([
            'company_id' => 'store-a', 'user_id' => null, 'payment_method' => 'cod',
            'payment_status' => 'pending', 'order_status' => $status,
            'subtotal' => 100, 'tax_amount' => 10, 'shipping_amount' => 20, 'total_amount' => 130,
        ]);
    }

    private function stock(float $quantity, string $company = 'store-a'): InventoryItem
    {
        $inventoryId = DB::table('inventory')->insertGetId(['company_id' => $company, 'quantity' => $quantity]);
        $id = DB::table('inventory_items')->insertGetId([
            'inventory_id' => $inventoryId, 'company_id' => $company, 'product_id' => 'product-a',
            'quantity' => $quantity, 'price' => 50,
        ]);
        DB::table('sales_channels')->insert(['id' => 'channel-'.$id, 'inventory_id' => $id,
            'channel_code' => 'ONLINE_STORE', 'quantity' => $quantity]);

        return InventoryItem::withoutGlobalScopes()->findOrFail($id);
    }

    public function test_confirmation_keeps_reserved_stock_and_activates_the_sale_once(): void
    {
        $order = $this->order('pending');
        $stock = $this->stock(4);
        DB::transaction(function () use ($order, $stock) {
            $allocation = (new SaleStockService)->consume($stock, 1, 'ONLINE_STORE');
            $item = CustomerOrderItem::create([
                'order_id' => $order->id, 'company_id' => 'store-a', 'product_id' => 'product-a',
                'quantity' => 1, 'unit_price' => 50, 'line_total' => 50,
                'stock_allocations' => [$allocation],
            ]);
            (new EcommerceSaleService)->recordStockOut($item);
        });
        self::assertSame('draft', $order->type);
        self::assertSame(0, DB::table('inventory_histories')->count());
        $order->order_status = 'confirmed';
        $order->call_confirmation_status = 'confirmed';
        $order->call_confirmed_at = now();
        $order->save();
        $order->order_status = 'processing';
        $order->save();
        self::assertSame('sale', $order->fresh()->type);
        self::assertSame('confirmed', $order->fresh()->call_confirmation_status);
        self::assertSame(1, DB::table('inventory_histories')->count());
        self::assertEquals(3, $stock->fresh()->quantity);
        self::assertSame(0, DB::table('transactions')->count());
    }

    public function test_both_tracking_views_show_confirmation_and_future_steps_as_pending(): void
    {
        foreach ([new CustomerOrderService, new \App\Services\Api\CompanyOrderService] as $service) {
            $method = new \ReflectionMethod($service, 'trackingSteps');
            $steps = $method->invoke($service, 'confirmed');
            self::assertSame(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'], array_column($steps, 'label'));
            self::assertSame([true, true, false, false, false], array_column($steps, 'completed'));
            self::assertSame([false, true, false, false, false], array_column($steps, 'current'));
            self::assertSame([false, false, false, false, false], array_column($method->invoke($service, 'cancelled'), 'completed'));
            self::assertSame([true, true, true, true, true], array_column($method->invoke($service, 'delivered'), 'completed'));
        }
    }

    public function test_cod_order_is_a_pos_sale_with_the_same_id_and_totals(): void
    {
        $order = $this->order();
        $sale = Invoice::withoutGlobalScopes()->findOrFail($order->id);
        self::assertSame('sale', $sale->type);
        self::assertSame($order->order_no, $sale->invoice_no);
        self::assertEquals(130, $sale->total);
        self::assertEquals(130, $sale->due_amount);
        self::assertEquals(0, $sale->payment_status);
        self::assertSame('pending', $order->fresh()->payment_status);
        self::assertSame(0, DB::table('orders')->count());
    }

    public function test_customer_is_not_recorded_as_a_pos_cashier(): void
    {
        $order = CustomerOrder::create([
            'company_id' => 'store-a', 'user_id' => 'customer-a', 'payment_method' => 'cod',
            'payment_status' => 'pending', 'order_status' => 'processing', 'total_amount' => 100,
        ]);
        self::assertSame('customer-a', $order->fresh()->user_id);
        self::assertSame('customer-a', $order->toArray()['user_id']);
        self::assertSame('customer-a', DB::table('invoices')->where('id', $order->id)->value('customer_id'));
        self::assertNull(DB::table('invoices')->where('id', $order->id)->value('user_id'));
        self::assertSame(1, CustomerOrder::where('customer_id', 'customer-a')->count());
        self::assertSame(0, CustomerOrder::where('customer_id', 'another-customer')->count());
    }

    public function test_pending_payment_activates_invoice_once_without_deducting_stock_again(): void
    {
        $order = $this->order('pending');
        self::assertSame('draft', $order->type);
        $order->payment_status = 'paid';
        $order->order_status = 'processing';
        $order->save();
        $order->save();
        self::assertSame('sale', $order->fresh()->type);
        self::assertSame(1, DB::table('transactions')->where('invoice_id', $order->id)->count());
        self::assertEquals(130, DB::table('transactions')->sum('amount'));
        self::assertEquals(0, $order->due_amount);
    }

    public function test_stale_gateway_metadata_does_not_demote_paid_invoice_items(): void
    {
        $stale = $this->order('pending');
        $item = CustomerOrderItem::create([
            'order_id' => $stale->id, 'company_id' => 'store-a', 'product_id' => 'product-a',
            'quantity' => 1, 'unit_price' => 100, 'line_total' => 110,
        ]);
        $paid = $stale->fresh();
        $paid->payment_status = 'paid';
        $paid->order_status = 'processing';
        $paid->save();
        $stale->persistGatewayAttributes(['gateway_txn_id' => 'provider-transaction']);
        self::assertSame('sale', $item->fresh()->type);
        self::assertSame('paid', $stale->fresh()->payment_status);
        self::assertSame('sale', $stale->fresh()->type);
        self::assertSame(1, DB::table('transactions')->count());
    }

    public function test_refund_preserves_original_collection_in_the_pos_ledger(): void
    {
        $order = $this->order();
        $order->payment_status = 'paid';
        $order->save();
        $order->return_amount = 110;
        $order->order_status = 'returned';
        $order->payment_status = 'refunded';
        $order->save();
        self::assertSame('refunded', $order->fresh()->payment_status);
        self::assertEquals(130, $order->fresh()->paid_amount);
        self::assertEquals(1, DB::table('invoices')->where('id', $order->id)->value('payment_status'));
        self::assertEquals(0, $order->fresh()->due_amount);
        self::assertSame(1, DB::table('transactions')->count());
    }

    public function test_multiple_allocations_restore_exact_batches_and_channels_only_once(): void
    {
        $first = $this->stock(2);
        $second = $this->stock(5);
        $order = $this->order();
        DB::transaction(function () use ($first, $second, $order, &$item) {
            $stock = new SaleStockService;
            $allocations = [$stock->consume($first, 2, 'ONLINE_STORE'), $stock->consume($second, 1, 'ONLINE_STORE')];
            $item = CustomerOrderItem::create([
                'order_id' => $order->id, 'company_id' => 'store-a', 'product_id' => 'product-a',
                'product_name' => 'Test', 'quantity' => 3, 'unit_price' => 50, 'line_total' => 150,
                'inventory_id' => $second->inventory_id, 'inventory_item_id' => $second->id,
                'stock_allocations' => $allocations,
            ]);
            (new EcommerceSaleService)->recordStockOut($item);
        });
        self::assertEquals(4, DB::table('inventory_items')->sum('quantity'));
        self::assertSame(2, DB::table('inventory_histories')->count());
        self::assertEquals(3, DB::table('invoice_items')->where('id', $item->id)->value('qty'));
        (new EcommerceSaleService)->restoreStock($item);
        (new EcommerceSaleService)->restoreStock($item);
        self::assertEquals(2, $first->fresh()->quantity);
        self::assertEquals(5, $second->fresh()->quantity);
        self::assertEquals(7, DB::table('inventory')->sum('quantity'));
        self::assertEquals(7, DB::table('sales_channels')->sum('quantity'));
    }

    public function test_channel_shortage_rolls_back_all_stock_changes(): void
    {
        $stock = $this->stock(5);
        DB::table('sales_channels')->update(['quantity' => 1]);
        try {
            DB::transaction(fn () => (new SaleStockService)->consume($stock, 2, 'ONLINE_STORE'));
            self::fail('Expected channel shortage');
        } catch (\RuntimeException $exception) {
            self::assertStringContainsString('channel stock', $exception->getMessage());
        }
        self::assertEquals(5, $stock->fresh()->quantity);
        self::assertEquals(5, DB::table('inventory')->sum('quantity'));
        self::assertEquals(1, DB::table('sales_channels')->sum('quantity'));
    }

    public function test_storefront_queries_do_not_include_pos_sales(): void
    {
        $this->order();
        DB::table('invoices')->insert(['id' => 'pos-sale', 'source' => 'pos', 'type' => 'sale', 'invoice_no' => 'POS-1']);
        self::assertSame(1, CustomerOrder::count());
        self::assertSame(2, DB::table('invoices')->count());
    }

    public function test_legacy_migration_preserves_order_identity_and_remaps_overlapping_item_ids(): void
    {
        DB::table('invoice_items')->insert(['id' => 1, 'invoice_id' => 'pos-existing', 'qty' => 1]);
        DB::table('orders')->insert([
            'id' => 'legacy-order', 'order_no' => 'ORD-OLD', 'user_id' => 'customer-a',
            'company_id' => 'store-a', 'payment_method' => 'cod', 'payment_status' => 'paid',
            'order_status' => 'delivered', 'subtotal' => 100, 'tax_amount' => 0, 'shipping_amount' => 20,
            'total_amount' => 120, 'placed_at' => '2026-09-01 12:00:00',
            'created_at' => '2026-09-01 12:00:00', 'updated_at' => '2026-09-01 12:00:00',
        ]);
        foreach ([1, 2] as $id) {
            DB::table('order_items')->insert(['id' => $id, 'order_id' => 'legacy-order', 'product_id' => 'p'.$id,
                'product_name' => 'Product '.$id, 'quantity' => 1, 'unit_price' => 50, 'line_total' => 50]);
            DB::table('order_return_requests')->insert(['id' => $id, 'order_id' => 'legacy-order', 'order_item_id' => $id,
                'status' => $id === 1 ? 'approved' : 'pending', 'refund_amount' => 50]);
        }
        $migration = require dirname(__DIR__, 2).'/database/migrations/2026_09_21_000001_move_ecommerce_sales_to_invoices.php';
        $migration->migrateOrders();
        $migration->migrateOrders();
        $order = CustomerOrder::findOrFail('legacy-order');
        self::assertSame('ORD-OLD', $order->invoice_no);
        self::assertSame('paid', $order->payment_status);
        self::assertEquals(120, $order->paid_amount);
        self::assertEquals(2, $order->qty);
        self::assertSame(2, $order->items->count());
        self::assertEquals(2, DB::table('order_return_requests')->where('id', 1)->value('order_item_id'));
        self::assertEquals(3, DB::table('order_return_requests')->where('id', 2)->value('order_item_id'));
        self::assertSame(1, DB::table('transactions')->count());
        self::assertSame(0, DB::table('inventory_histories')->count());
        self::assertSame(0, DB::table('inventory')->count());
        self::assertEquals(50, $order->return_amount);
        self::assertEquals(-50, DB::table('invoices')->where('type', 'return')->sum('total'));
        self::assertNotNull($order->items->firstWhere('id', 2)->stock_restored_at);
    }

    public function test_return_writes_pos_return_ledger_and_cannot_restore_twice(): void
    {
        $stock = $this->stock(3);
        $order = $this->order();
        $item = DB::transaction(function () use ($stock, $order) {
            $allocation = (new SaleStockService)->consume($stock, 1, 'ONLINE_STORE');

            return CustomerOrderItem::create([
                'order_id' => $order->id, 'company_id' => 'store-a', 'product_id' => 'product-a',
                'quantity' => 1, 'unit_price' => 50, 'line_total' => 50,
                'inventory_id' => $stock->inventory_id, 'inventory_item_id' => $stock->id,
                'stock_allocations' => [$allocation],
            ]);
        });
        (new EcommerceSaleService)->restoreStock($item, true);
        (new EcommerceSaleService)->restoreStock($item, true);
        self::assertEquals(3, $stock->fresh()->quantity);
        self::assertSame(1, DB::table('invoices')->where('type', 'return')->count());
        self::assertEquals(-1, DB::table('invoice_items')->where('original_sale_item_id', $item->id)->sum('qty'));
        self::assertEquals(50, $order->fresh()->return_amount);
        self::assertSame(1, CustomerOrderItem::count());
    }

    public function test_stock_consumer_rejects_an_inventory_from_another_company(): void
    {
        $stock = $this->stock(5);
        DB::table('inventory')->where('id', $stock->inventory_id)->update(['company_id' => 'other-store']);
        $this->expectException(\RuntimeException::class);
        DB::transaction(fn () => (new SaleStockService)->consume($stock, 1));
    }

    public function test_actual_gateway_success_and_cancel_paths_use_the_common_ledger(): void
    {
        $service = new CustomerOrderService;
        $order = $this->order('pending');
        $stock = $this->stock(4);
        DB::transaction(function () use ($stock, $order) {
            $allocation = (new SaleStockService)->consume($stock, 2, 'ONLINE_STORE');
            $item = CustomerOrderItem::create([
                'order_id' => $order->id, 'company_id' => 'store-a', 'product_id' => 'product-a',
                'quantity' => 2, 'unit_price' => 50, 'line_total' => 100,
                'stock_allocations' => [$allocation],
            ]);
            (new EcommerceSaleService)->recordStockOut($item);
        });
        self::assertTrue($service->completeGatewayOrderPayment($order)['status']);
        self::assertTrue($service->completeGatewayOrderPayment($order)['status']);
        self::assertFalse($service->cancelGatewayOrderPayment($order)['status']);
        self::assertEquals(2, $stock->fresh()->quantity);
        self::assertSame('sale', DB::table('inventory_histories')->value('type'));
        self::assertSame(1, DB::table('transactions')->count());

        $cancelled = $this->order('pending');
        DB::transaction(function () use ($stock, $cancelled) {
            $allocation = (new SaleStockService)->consume($stock, 1, 'ONLINE_STORE');
            $item = CustomerOrderItem::create([
                'order_id' => $cancelled->id, 'company_id' => 'store-a', 'product_id' => 'product-a',
                'quantity' => 1, 'unit_price' => 50, 'line_total' => 50, 'stock_allocations' => [$allocation],
            ]);
            (new EcommerceSaleService)->recordStockOut($item);
        });
        self::assertTrue($service->cancelGatewayOrderPayment($cancelled)['status']);
        self::assertNull(CustomerOrder::find($cancelled->id));
        self::assertEquals(2, $stock->fresh()->quantity);
        self::assertEquals(2, DB::table('sales_channels')->sum('quantity'));
        self::assertNotNull(DB::table('invoices')->where('id', $cancelled->id)->value('deleted_at'));
        self::assertFalse($service->completeGatewayOrderPayment($cancelled)['status']);
        self::assertSame(1, DB::table('transactions')->count());
    }

    public function test_pos_edit_cannot_bypass_ecommerce_order_lifecycle(): void
    {
        $order = $this->order();
        $service = new InvoiceService;
        $method = new \ReflectionMethod($service, 'assertPosManagedInvoices');
        // Use a validator stub: this test only needs to observe the rejection, not render a response.
        $validator = \Mockery::mock(Factory::class);
        $validation = \Mockery::mock(Validator::class);
        $validation->shouldReceive('errors')->andReturn(new MessageBag);
        $validator->shouldReceive('make')->andReturn($validation);
        Container::getInstance()->instance('validator', $validator);
        $this->expectException(ValidationException::class);
        $method->invoke($service, [$order->id]);
    }
}
