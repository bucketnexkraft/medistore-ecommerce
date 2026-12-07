<?php

namespace Tests\Feature;

use App\Models\CustomerOrder;
use App\Models\OrderReturnRequest;
use App\Models\PayoutRequest;
use App\Models\ProductReview;
use App\Models\User;
use App\Observers\EcommerceActivityObserver;
use App\Services\Api\NotificationService;
use Illuminate\Container\Container;
use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Events\Dispatcher;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Facades\Schema;
use PHPUnit\Framework\TestCase;

class EcommerceNotificationTest extends TestCase
{
    private User $customer;
    private User $admin;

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
        Auth::swap(new class {
            public function check() { return false; }
            public function user() { return null; }
            public function id() { return null; }
        });
        // Load schema definitions into an isolated database, never application data.
        $sql = file_get_contents(dirname(__DIR__, 3).'/database_latest.sql');
        foreach (['user', 'company', 'notifications', 'invoices', 'invoice_items', 'transactions', 'inventory_histories'] as $name) {
            preg_match('/CREATE TABLE `'.preg_quote($name, '/').'` \((.*?)\) ENGINE=/s', $sql, $match);
            self::assertNotEmpty($match);
            Schema::create($name, function (Blueprint $table) use ($match) {
                foreach (explode("\n", $match[1]) as $line) {
                    if (! preg_match('/^\s*`([^`]+)`\s+(\w+)/', $line, $column)) continue;
                    $definition = $table->text($column[1])->nullable();
                    if ($column[1] === 'id' || $column[1] === 'company_id' && $table->getTable() === 'company') $definition->primary();
                }
            });
        }
        foreach (['2026_06_29_120100_create_orders_table.php', '2026_06_29_120200_create_order_items_table.php',
            '2026_07_05_150000_create_order_return_requests_table.php', '2026_07_05_160000_create_payout_requests_table.php',
            '2026_06_30_150000_create_product_reviews_table.php',
            '2026_08_25_000001_add_referral_fields_to_payout_requests_table.php',
            '2026_09_21_000001_move_ecommerce_sales_to_invoices.php'] as $file) {
            (require dirname(__DIR__, 2).'/database/migrations/'.$file)->up();
        }
        $this->admin = User::create(['first_name' => 'Owner', 'company_id' => 'store-a', 'role' => 32, 'status' => 1]);
        $this->customer = User::create(['first_name' => 'Customer', 'company_id' => 'store-a', 'role' => 50, 'status' => 1]);
        User::create(['first_name' => 'Other owner', 'company_id' => 'store-b', 'role' => 32, 'status' => 1]);
        User::create(['first_name' => 'Backoffice', 'role' => 1, 'is_super_admin' => 1, 'status' => 1]);
        DB::table('company')->insert(['company_id' => 'store-a', 'user_id' => $this->admin->id]);
        foreach ([User::class, CustomerOrder::class, PayoutRequest::class, OrderReturnRequest::class, ProductReview::class] as $model) {
            $model::observe(EcommerceActivityObserver::class);
        }
    }

    private function countFor(User $user, string $event): int
    {
        return $user->notifications()->get()->filter(fn ($notification) => $notification->data['event'] === $event)->count();
    }

    public function test_registration_goes_only_to_the_store_admin(): void
    {
        User::create(['first_name' => 'New customer', 'company_id' => 'store-a', 'role' => 50, 'status' => 1]);
        self::assertSame(1, $this->countFor($this->admin, 'customer.registered'));
        self::assertSame(1, DB::table('notifications')->count());
        User::create(['first_name' => 'Staff', 'company_id' => 'store-a', 'role' => 2, 'status' => 1]);
        self::assertSame(1, DB::table('notifications')->count());
    }

    public function test_payout_submission_and_decision_notify_admin_and_customer_once(): void
    {
        $payout = PayoutRequest::create(['company_id' => 'store-a', 'user_id' => $this->customer->id,
            'request_type' => 'customer', 'amount' => 50, 'description' => 'Wallet payout', 'status' => 'pending']);
        self::assertSame(1, $this->countFor($this->admin, 'payout.requested'));
        self::assertSame(1, $this->countFor($this->customer, 'payout.requested'));
        $payout->update(['status' => 'rejected', 'rejection_reason' => 'Check account details']);
        $payout->save();
        self::assertSame(1, $this->countFor($this->customer, 'payout.status_changed'));
        self::assertSame(1, $this->countFor($this->admin, 'payout.status_changed'));
        self::assertStringContainsString('Check account details', $this->customer->notifications()->get()->firstWhere('data.event', 'payout.status_changed')->data['message']);
        self::assertSame(4, DB::table('notifications')->count());
    }

    public function test_return_submission_and_approval_notify_both_recipients(): void
    {
        $return = OrderReturnRequest::create(['company_id' => 'store-a', 'user_id' => $this->customer->id,
            'order_id' => 'order-a', 'order_item_id' => 1, 'product_id' => 'product-a', 'reason' => 'Wrong size', 'status' => 'pending']);
        $return->update(['status' => 'approved', 'refund_amount' => 25]);
        $return->save();
        self::assertSame(1, $this->countFor($this->customer, 'return.requested'));
        self::assertSame(1, $this->countFor($this->customer, 'return.status_changed'));
        self::assertSame(4, DB::table('notifications')->count());
    }

    public function test_reviews_notify_only_admin_and_unchanged_reviews_do_not_duplicate(): void
    {
        $review = ProductReview::create(['company_id' => 'store-a', 'user_id' => $this->customer->id,
            'order_id' => 'order-a', 'product_id' => 'product-a', 'rating' => 5]);
        $review->save();
        $review->update(['rating' => 4]);
        self::assertSame(1, $this->countFor($this->admin, 'review.submitted'));
        self::assertSame(1, $this->countFor($this->admin, 'review.updated'));
        self::assertSame(2, DB::table('notifications')->count());
    }

    public function test_notifications_roll_back_with_the_business_transaction(): void
    {
        DB::beginTransaction();
        User::create(['first_name' => 'Rolled back', 'company_id' => 'store-a', 'role' => 50, 'status' => 1]);
        self::assertSame(1, DB::table('notifications')->count());
        DB::rollBack();
        self::assertSame(0, DB::table('notifications')->count());
    }

    public function test_customer_from_another_store_cannot_receive_or_read_notifications(): void
    {
        $other = User::create(['first_name' => 'Other customer', 'company_id' => 'store-b', 'role' => 50, 'status' => 1]);
        PayoutRequest::create(['company_id' => 'store-a', 'user_id' => $other->id,
            'request_type' => 'customer', 'amount' => 5, 'description' => 'Test', 'status' => 'pending']);
        self::assertSame(0, $other->notifications()->count());
        $id = $this->admin->notifications()->value('id');
        $service = new NotificationService;
        self::assertFalse($service->markRead($other, $id));
        self::assertTrue($service->markRead($this->admin, $id));
        self::assertSame(0, $service->unreadCount($this->admin));
    }

    public function test_orders_notify_both_recipients_for_order_and_payment_changes(): void
    {
        $order = CustomerOrder::create(['company_id' => 'store-a', 'user_id' => $this->customer->id,
            'payment_method' => 'cod', 'payment_status' => 'pending', 'order_status' => 'pending', 'total_amount' => 100]);
        self::assertSame(1, $this->countFor($this->customer, 'order.placed'));
        $order->order_status = 'shipped';
        $order->save();
        $order->save();
        self::assertSame(1, $this->countFor($this->customer, 'order.status_changed'));
        $order->payment_status = 'paid';
        $order->save();
        $order->save();
        self::assertSame(1, $this->countFor($this->customer, 'order.payment_changed'));
        self::assertSame(6, DB::table('notifications')->count());
    }
}
