<?php

namespace App\Services;

use App\Models\CustomerOrder;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class OrderCustomerCommunicationService
{
    public function __construct(
        private readonly DynamicMailService $mail,
        private readonly CompanySmsService $sms,
    ) {}

    public function recipientEmail(CustomerOrder $order): ?string
    {
        $order->loadMissing(['shippingAddress', 'user']);
        foreach ([$order->shippingAddress?->email, $order->user?->email] as $email) {
            $email = trim((string) $email);
            if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
                return $email;
            }
        }
        return null;
    }

    public function sendEmail(CustomerOrder $order, string $event): void
    {
        $email = $this->recipientEmail($order);
        if (! $email) {
            Log::warning('Order notification has no valid customer email.', ['order_id' => $order->id]);
            return;
        }
        $order->loadMissing(['items', 'company']);
        $company = $order->company;
        $shopName = $company?->name ?: 'Shop';
        $customerName = $order->shippingAddress?->full_name
            ?: trim(($order->user?->first_name ?? '').' '.($order->user?->last_name ?? '')) ?: 'Customer';
        $status = Str::headline($event === 'payment_changed' ? $order->payment_status : $order->order_status);
        $subject = match ($event) {
            'placed' => "Invoice for order #{$order->order_no} from {$shopName}",
            'payment_changed' => "Payment for order #{$order->order_no}: {$status}",
            default => "Order #{$order->order_no}: {$status}",
        };
        $html = view('mails.customer-order-notification', compact('order', 'event', 'shopName', 'customerName', 'status'))->render();

        if ($event === 'placed') {
            $pdf = Pdf::loadView('pdf.customer-order-invoice', [
                'order' => $order, 'seller' => $company, 'shippingAddress' => $order->shippingAddress,
                'companyInfo' => [
                    'name' => $shopName, 'email' => $company?->email,
                    'phone' => $company?->phone_number,
                    'address' => collect([$company?->address, $company?->city, $company?->state,
                        $company?->post_code, $company?->country])->filter()->implode(', '),
                ],
            ])->setPaper('a4')->output();
            $filename = 'invoice-'.Str::slug((string) $order->order_no).'.pdf';
            $sent = $this->mail->sendHtmlWithAttachment($email, $subject, $html, $pdf, $filename);
        } else {
            $sent = $this->mail->sendHtml($email, $subject, $html);
        }
        if (! $sent) {
            throw new \RuntimeException('Order customer email delivery failed.');
        }
    }

    public function sendSms(CustomerOrder $order, string $event): void
    {
        $order->loadMissing(['company', 'shippingAddress', 'user']);
        $company = $order->company;
        $phone = trim((string) ($order->shippingAddress?->phone ?: $order->user?->phone));
        // A store without SMS credentials cannot deliver; avoid retrying a disabled channel.
        if (! $company || blank($company->sms_service_provider) || blank($company->sms_api_key)
            || blank($company->sms_sender_id) || $phone === '') {
            Log::warning('Order SMS skipped: missing SMS configuration or phone.', ['order_id' => $order->id]);
            return;
        }
        $sent = match ($event) {
            'placed' => $this->sms->sendOrderConfirmation($order),
            'payment_changed' => $this->sms->sendOrderTemplate($order, 'order_payment_updated'),
            default => $this->sms->sendOrderStatusUpdated($order),
        };
        if (! $sent) {
            throw new \RuntimeException('Order customer SMS delivery failed.');
        }
    }
}
