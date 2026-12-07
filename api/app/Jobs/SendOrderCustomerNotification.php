<?php

namespace App\Jobs;

use App\Models\CustomerOrder;
use App\Services\OrderCustomerCommunicationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SendOrderCustomerNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public array $backoff = [60, 300, 900];
    public int $timeout = 60;

    public function __construct(
        public string $orderId,
        public string $companyId,
        public string $event,
        public string $channel,
        public string $orderStatus,
        public string $paymentStatus,
    ) {}

    public function handle(OrderCustomerCommunicationService $communications): void
    {
        $order = CustomerOrder::query()->where('company_id', $this->companyId)
            ->with(['items', 'shippingAddress', 'company', 'user'])->find($this->orderId);
        if (! $order) {
            return;
        }

        // Mutate only the in-memory model; never save an old transition back to the order.
        $order->order_status = $this->orderStatus;
        $order->payment_status = $this->paymentStatus;
        if ($this->channel === 'email') {
            $communications->sendEmail($order, $this->event);
        } else {
            $communications->sendSms($order, $this->event);
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Order customer notification failed.', [
            'order_id' => $this->orderId, 'company_id' => $this->companyId,
            'event' => $this->event, 'channel' => $this->channel,
            'error' => $exception->getMessage(),
        ]);
    }
}
