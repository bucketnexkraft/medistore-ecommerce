<?php

namespace Tests\Feature;

use App\Jobs\SendOrderCustomerNotification;
use App\Models\CustomerOrder;
use App\Models\User;
use App\Models\UserShipping;
use App\Observers\OrderCustomerCommunicationObserver;
use App\Services\CompanySmsService;
use App\Services\DynamicMailService;
use App\Services\EcommerceSaleService;
use App\Services\OrderCustomerCommunicationService;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Mockery;
use PHPUnit\Framework\TestCase;

class OrderCustomerCommunicationTest extends TestCase
{
    private $app;

    protected function setUp(): void
    {
        parent::setUp();
        Facade::clearResolvedInstances();
        $this->app = require dirname(__DIR__, 2).'/bootstrap/app.php';
        $this->app->make(Kernel::class)->bootstrap();
        restore_error_handler();
        restore_exception_handler();
        config(['database.default' => 'sqlite', 'database.connections.sqlite.database' => ':memory:',
            'queue.default' => 'database', 'queue.connections.database.connection' => 'sqlite',
            'order_notifications.connection' => 'database', 'logging.default' => 'stderr']);
        DB::purge('sqlite');
        CustomerOrder::flushEventListeners();
        Model::clearBootedModels();
        CustomerOrder::observe(OrderCustomerCommunicationObserver::class);
        Auth::swap(new class {
            public function check() { return false; }
            public function user() { return null; }
            public function id() { return null; }
        });
        $sale = Mockery::mock(EcommerceSaleService::class);
        $sale->shouldReceive('recordPayment', 'voidSale', 'syncStockHistory')->andReturnNull();
        $this->app->instance(EcommerceSaleService::class, $sale);

        // Only schema definitions are read; all test data lives in SQLite memory.
        $sql = file_get_contents(dirname(__DIR__, 3).'/database_latest.sql');
        foreach (['invoices', 'invoice_items', 'user_shipping', 'user', 'company', 'transactions', 'inventory_histories'] as $name) {
            preg_match('/CREATE TABLE `'.preg_quote($name, '/').'` \((.*?)\) ENGINE=/s', $sql, $match);
            self::assertNotEmpty($match);
            Schema::create($name, function (Blueprint $table) use ($match, $name) {
                foreach (explode("\n", $match[1]) as $line) {
                    if (! preg_match('/^\s*`([^`]+)`\s+(\w+)/', $line, $column)) continue;
                    if ($column[1] === 'id' && $name === 'user_shipping') {
                        $table->increments('id');
                        continue;
                    }
                    $definition = $table->text($column[1])->nullable();
                    if ($column[1] === 'id' || $column[1] === 'company_id' && $name === 'company') $definition->primary();
                }
            });
        }
        foreach (['2026_06_29_120100_create_orders_table.php', '2026_06_29_120200_create_order_items_table.php',
            '2026_09_21_000001_move_ecommerce_sales_to_invoices.php'] as $file) {
            (require dirname(__DIR__, 2).'/database/migrations/'.$file)->up();
        }
        Schema::create('jobs', function (Blueprint $table) {
            $table->bigIncrements('id'); $table->string('queue'); $table->longText('payload');
            $table->unsignedTinyInteger('attempts'); $table->unsignedInteger('reserved_at')->nullable();
            $table->unsignedInteger('available_at'); $table->unsignedInteger('created_at');
        });
    }

    protected function tearDown(): void
    {
        Mockery::close();
        DB::disconnect('sqlite');
        Facade::clearResolvedInstances();
        parent::tearDown();
    }

    private function order(): CustomerOrder
    {
        $shipping = UserShipping::create(['full_name' => 'Guest Customer', 'email' => 'guest@example.com',
            'phone' => '01712345678', 'address' => 'Dhaka']);
        return CustomerOrder::create(['company_id' => 'store-a', 'user_id' => null,
            'user_shipping_id' => $shipping->id, 'payment_method' => 'cod', 'payment_status' => 'pending',
            'order_status' => 'pending', 'subtotal' => 100, 'total_amount' => 100]);
    }

    private function jobs(): array
    {
        return DB::table('jobs')->orderBy('id')->get()->map(fn ($row) =>
            unserialize(json_decode($row->payload, true)['data']['command']))->all();
    }

    public function test_guest_invoice_jobs_wait_for_commit_and_rollback_discards_delivery(): void
    {
        DB::beginTransaction();
        $this->order();
        self::assertSame(0, DB::table('jobs')->count());
        DB::rollBack();
        self::assertSame(0, DB::table('jobs')->count());
        self::assertSame(0, CustomerOrder::count());
        DB::beginTransaction();
        $order = $this->order();
        self::assertSame(0, DB::table('jobs')->count());
        DB::commit();
        $jobs = $this->jobs();
        self::assertCount(2, $jobs);
        self::assertSame(['email', 'sms'], array_column($jobs, 'channel'));
        self::assertSame('placed', $jobs[0]->event);
        self::assertSame($order->id, $jobs[0]->orderId);
        self::assertTrue($jobs[0]->afterCommit);
    }

    public function test_every_status_and_payment_transition_queues_both_channels_without_duplicate_saves(): void
    {
        $order = $this->order();
        foreach (['processing', 'shipped', 'delivered', 'returned', 'cancelled'] as $status) {
            $order->update(['order_status' => $status]);
            $order->save();
        }
        $order->update(['payment_status' => 'paid']);
        $order->save();
        $order->update(['payment_status' => 'refunded']);
        $order->save();
        $jobs = $this->jobs();
        self::assertCount(16, $jobs);
        self::assertSame(['processing', 'shipped', 'delivered', 'returned', 'cancelled'],
            array_column(array_values(array_filter($jobs, fn ($job) => $job->event === 'status_changed' && $job->channel === 'email')), 'orderStatus'));
        self::assertSame(['paid', 'refunded'],
            array_column(array_values(array_filter($jobs, fn ($job) => $job->event === 'payment_changed' && $job->channel === 'sms')), 'paymentStatus'));
    }

    public function test_guest_invoice_email_has_pdf_and_uses_checkout_email(): void
    {
        $order = $this->order()->load(['shippingAddress', 'items']);
        $order->setRelation('user', null)->setRelation('company', null);
        $mail = Mockery::mock(DynamicMailService::class);
        $mail->shouldReceive('sendHtmlWithAttachment')->once()->with('guest@example.com',
            Mockery::type('string'), Mockery::on(fn ($html) => str_contains($html, 'Guest Customer') && str_contains($html, $order->order_no)),
            Mockery::on(fn ($binary) => str_starts_with($binary, '%PDF-')), Mockery::on(fn ($filename) => str_ends_with($filename, '.pdf')))->andReturnTrue();
        (new OrderCustomerCommunicationService($mail, new CompanySmsService))->sendEmail($order, 'placed');
    }

    public function test_registered_customer_email_is_fallback_when_shipping_email_is_missing(): void
    {
        $order = new CustomerOrder;
        $order->setRelation('shippingAddress', new UserShipping(['email' => '']));
        $order->setRelation('user', new User(['email' => 'account@example.com']));
        $service = new OrderCustomerCommunicationService(new DynamicMailService, new CompanySmsService);
        self::assertSame('account@example.com', $service->recipientEmail($order));
        $order->shippingAddress->email = 'checkout@example.com';
        self::assertSame('checkout@example.com', $service->recipientEmail($order));
    }

    public function test_status_email_uses_event_snapshot_and_stays_in_its_store(): void
    {
        $order = $this->order();
        $job = new SendOrderCustomerNotification($order->id, 'store-a', 'status_changed', 'email', 'shipped', 'pending');
        $order->update(['order_status' => 'delivered']);
        $service = Mockery::mock(OrderCustomerCommunicationService::class);
        $service->shouldReceive('sendEmail')->once()->with(Mockery::on(fn ($snapshot) =>
            $snapshot->order_status === 'shipped' && $snapshot->payment_status === 'pending'), 'status_changed');
        $job->handle($service);
        self::assertSame('delivered', $order->fresh()->order_status);
        (new SendOrderCustomerNotification($order->id, 'store-b', 'placed', 'email', 'pending', 'pending'))->handle($service);
    }

    public function test_all_status_sms_templates_reach_guest_phone_and_provider_failure_retries(): void
    {
        DB::table('company')->insert(['company_id' => 'store-a', 'name' => 'Test Store',
            'sms_service_provider' => 'bulk_sms_bd', 'sms_api_key' => 'test-key', 'sms_sender_id' => 'Test']);
        Http::fake(['*' => Http::response(['response_code' => 202])]);
        $order = $this->order();
        $service = new OrderCustomerCommunicationService(new DynamicMailService, new CompanySmsService);
        foreach (['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'] as $status) {
            $order->order_status = $status;
            $service->sendSms($order, 'status_changed');
        }
        $order->payment_status = 'paid';
        $service->sendSms($order, 'payment_changed');
        Http::assertSentCount(7);
        Http::assertSent(fn ($request) => $request['number'] === '8801712345678'
            && str_contains($request['message'], 'Cancelled'));
        Http::swap(new \Illuminate\Http\Client\Factory);
        Http::fake(['*' => Http::response(['response_code' => 500], 500)]);
        $this->expectException(\RuntimeException::class);
        $service->sendSms($order, 'status_changed');
    }

    public function test_email_failure_is_retryable(): void
    {
        $order = $this->order()->load(['shippingAddress']);
        $order->setRelation('company', null)->setRelation('user', null);
        $mail = Mockery::mock(DynamicMailService::class);
        $mail->shouldReceive('sendHtml')->once()->andReturnFalse();
        $this->expectException(\RuntimeException::class);
        (new OrderCustomerCommunicationService($mail, new CompanySmsService))->sendEmail($order, 'status_changed');
    }
}
