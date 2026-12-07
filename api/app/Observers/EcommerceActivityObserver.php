<?php

namespace App\Observers;

use App\Models\CustomerOrder;
use App\Models\OrderReturnRequest;
use App\Models\PayoutRequest;
use App\Models\ProductReview;
use App\Models\User;
use App\Services\Api\EcommerceNotificationService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class EcommerceActivityObserver
{
    public function __construct(private readonly EcommerceNotificationService $notifications) {}

    public function created(Model $model): void
    {
        if ($model instanceof CustomerOrder) {
            $this->send($model, 'order.placed', 'New order placed',
                "Order {$model->order_no} has been placed.",
                "Your order {$model->order_no} has been placed successfully.",
                '/invoices/orders', '/user-dashboard/orders');
        } elseif ($model instanceof User && (int) $model->role === User::ECOMMERCE_USER_ROLE) {
            $name = trim($model->first_name.' '.$model->last_name) ?: 'A customer';
            $this->send($model, 'customer.registered', 'Customer registration',
                "{$name} registered in your store.", null,
                '/users', '/user-dashboard');
        } elseif ($model instanceof PayoutRequest && $model->request_type === 'customer') {
            $this->send($model, 'payout.requested', 'Payout requested',
                "A customer requested a payout of {$model->amount}.",
                "Your payout request for {$model->amount} has been submitted.",
                '/invoices/payouts', '/user-dashboard/payouts');
        } elseif ($model instanceof OrderReturnRequest) {
            $this->send($model, 'return.requested', 'Return requested',
                'A customer submitted an order return request.',
                'Your return request has been submitted for review.',
                '/invoices/returns', '/user-dashboard/orders');
        } elseif ($model instanceof ProductReview) {
            $this->review($model, false);
        }
    }

    public function updated(Model $model): void
    {
        if ($model instanceof CustomerOrder) {
            if ($model->wasChanged('order_status')) {
                $status = Str::headline((string) $model->order_status);
                $this->send($model, 'order.status_changed', 'Order status updated',
                    "Order {$model->order_no} is now {$status}.",
                    "Your order {$model->order_no} is now {$status}.",
                    '/invoices/orders', '/user-dashboard/orders');
            }
            if ($model->wasChanged('order_payment_status')) {
                $status = Str::headline($model->payment_status);
                $this->send($model, 'order.payment_changed', 'Order payment updated',
                    "Payment for order {$model->order_no} is now {$status}.",
                    "Payment for your order {$model->order_no} is now {$status}.",
                    '/invoices/orders', '/user-dashboard/orders');
            }
        } elseif ($model instanceof PayoutRequest && $model->request_type === 'customer' && $model->wasChanged('status')) {
            $status = Str::headline((string) $model->status);
            $reason = $model->status === 'rejected' && $model->rejection_reason ? ' Reason: '.$model->rejection_reason : '';
            $this->send($model, 'payout.status_changed', 'Payout status updated',
                "Payout request for {$model->amount} is now {$status}.",
                "Your payout request for {$model->amount} is now {$status}.{$reason}",
                '/invoices/payouts', '/user-dashboard/payouts');
        } elseif ($model instanceof OrderReturnRequest && $model->wasChanged('status')) {
            $status = Str::headline((string) $model->status);
            $detail = $model->status === 'approved' ? " Refund amount: {$model->refund_amount}." : '';
            $detail .= $model->status === 'rejected' && $model->rejection_reason ? ' Reason: '.$model->rejection_reason : '';
            $this->send($model, 'return.status_changed', 'Return status updated',
                "An order return request is now {$status}.",
                "Your return request is now {$status}.{$detail}",
                '/invoices/returns', '/user-dashboard/orders');
        } elseif ($model instanceof ProductReview && $model->wasChanged(['rating', 'comment'])) {
            $this->review($model, true);
        }
    }

    private function review(ProductReview $review, bool $updated): void
    {
        $this->send($review, $updated ? 'review.updated' : 'review.submitted',
            $updated ? 'Product review updated' : 'New product review',
            "A customer ".($updated ? 'updated' : 'submitted')." a {$review->rating}/5 product review.",
            null, '/invoices/orders', '/user-dashboard/orders');
    }

    private function send(Model $model, string $event, string $title, string $adminMessage, ?string $customerMessage, string $adminUrl, string $customerUrl): void
    {
        $context = ['resource_id' => (string) $model->getKey()];
        if ($model instanceof CustomerOrder) {
            $context += ['order_id' => (string) $model->id, 'order_no' => $model->order_no,
                'order_status' => $model->order_status, 'payment_status' => $model->payment_status];
        } else {
            foreach (['order_id', 'product_id', 'status', 'rating', 'refund_amount', 'amount'] as $key) {
                if ($model->getAttribute($key) !== null) {
                    $context[$key] = $model->getAttribute($key);
                }
            }
        }
        $this->notifications->send($model->company_id, $model instanceof User ? (string) $model->id : $model->user_id,
            $event, $title, $adminMessage, $customerMessage, $adminUrl, $customerUrl, $context);
    }
}
