<?php

namespace App\Observers;

use App\Jobs\SendOrderCustomerNotification;
use App\Models\CustomerOrder;

class OrderCustomerCommunicationObserver
{
    public function created(CustomerOrder $order): void
    {
        $this->dispatch($order, 'placed');
    }

    public function updated(CustomerOrder $order): void
    {
        if ($order->wasChanged('order_status')) {
            $this->dispatch($order, 'status_changed');
        }
        if ($order->wasChanged('order_payment_status')) {
            $this->dispatch($order, 'payment_changed');
        }
    }

    private function dispatch(CustomerOrder $order, string $event): void
    {
        // Preserve each transition even when the worker runs after later updates.
        foreach (['email', 'sms'] as $channel) {
            SendOrderCustomerNotification::dispatch(
                (string) $order->id, (string) $order->company_id, $event, $channel,
                (string) $order->order_status, (string) $order->payment_status,
            )->onConnection(config('order_notifications.connection', 'database'))->afterCommit();
        }
    }
}
