<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Order {{ $order->order_no }}</title></head>
<body style="font-family:Arial,sans-serif;color:#111827;line-height:1.6">
    <h1 style="font-size:24px">{{ $shopName }}</h1>
    <p>Hello {{ $customerName }},</p>
    @if($event === 'placed')
        <p>Thank you for your order. Your invoice is attached to this email.</p>
    @elseif($event === 'payment_changed')
        <p>Payment for your order <strong>{{ $order->order_no }}</strong> is now <strong>{{ $status }}</strong>.</p>
    @else
        <p>Your order <strong>{{ $order->order_no }}</strong> is now <strong>{{ $status }}</strong>.</p>
    @endif
    <p>Order: <strong>{{ $order->order_no }}</strong><br>
        Order status: {{ Illuminate\Support\Str::headline($order->order_status) }}<br>
        Payment status: {{ Illuminate\Support\Str::headline($order->payment_status) }}</p>
    @if($event === 'placed')
        <table style="width:100%;border-collapse:collapse" cellpadding="8">
            <thead><tr><th align="left">Item</th><th align="right">Quantity</th><th align="right">Total</th></tr></thead>
            <tbody>@foreach($order->items as $item)
                <tr><td>{{ $item->product_name }}</td><td align="right">{{ $item->quantity }}</td><td align="right">{{ number_format((float) $item->line_total, 2) }}</td></tr>
            @endforeach</tbody>
        </table>
    @endif
    <p>Total: <strong>{{ number_format((float) $order->total_amount, 2) }}</strong></p>
    <p>Thank you for shopping with {{ $shopName }}.</p>
</body>
</html>
