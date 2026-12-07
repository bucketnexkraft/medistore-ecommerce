<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class CustomerOrder extends Model
{
    use HasFactory;

    protected $table = 'invoices';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $appends = ['user_id'];
    protected $attributes = ['order_status' => 'pending'];

    protected $fillable = [
        'id',
        'order_no',
        'user_id',
        'user_shipping_id',
        'company_id',
        'group_purchase_id',
        'payment_method',
        'payment_status',
        'payable_amount',
        'trx',
        'remarks',
        'group_purchase_discount_status',
        'order_status',
        'call_confirmation_status',
        'call_confirmed_at',
        'call_confirmed_by',
        'cancelled_by',
        'subtotal',
        'tax_amount',
        'shipping_amount',
        'total_amount',
        'group_discount_amount',
        'coupon_code',
        'coupon_discount_amount',
        'gateway_txn_id',
        'payment_payload',
        'placed_at',
    ];

    protected $casts = [
        'payable_amount' => 'decimal:2',
        'subtotal' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'shipping_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'group_discount_amount' => 'decimal:2',
        'coupon_discount_amount' => 'decimal:2',
        'payment_payload' => 'array',
        'placed_at' => 'datetime',
        'call_confirmed_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::addGlobalScope('ecommerce', fn ($query) => $query->where('invoices.source', 'ecommerce')->whereNotNull('invoices.order_no'));
        static::addGlobalScope('not_deleted', fn ($query) => $query->whereNull('invoices.deleted_at'));
        static::saving(fn (self $model) => $model->syncInvoiceAttributes());
        static::saved(function (self $model) {
            $lifecycleChanged = $model->isDirty(['type', 'order_status']);
            if ($lifecycleChanged) {
                CustomerOrderItem::query()->where('order_id', $model->id)->update(['type' => $model->type]);
            }
            if ($lifecycleChanged && $model->type === 'sale') {
                foreach ($model->items()->get() as $item) {
                    app(\App\Services\EcommerceSaleService::class)->syncStockHistory($item);
                }
            } elseif ($lifecycleChanged && $model->order_status === 'cancelled') {
                app(\App\Services\EcommerceSaleService::class)->voidSale($model);
            }
            if ($model->isDirty('order_payment_status')) {
                app(\App\Services\EcommerceSaleService::class)->recordPayment($model);
            }
        });
        static::creating(function (self $model) {
            if (empty($model->id)) {
                $model->id = substr(uniqid(), 0, 13) . '-ord-' . random_int(100000, 999999);
            }

            if (empty($model->order_no)) {
                $model->order_no = 'ORD-'.now()->format('Ymd').'-'.strtoupper(bin2hex(random_bytes(5)));
            }

            if (empty($model->placed_at)) {
                $model->placed_at = now();
            }
            $model->syncInvoiceAttributes();
        });
    }

    // The storefront calls the customer user_id; POS reserves user_id for the cashier.
    public function getUserIdAttribute($value): ?string
    {
        return $this->attributes['customer_id'] ?? null;
    }

    public function setUserIdAttribute($value): void
    {
        $this->attributes['customer_id'] = $value;
    }

    // Keep the storefront contract (string status) separate from POS's numeric status.
    public function getPaymentStatusAttribute($value): string
    {
        return (string) ($this->attributes['order_payment_status'] ?? 'pending');
    }

    public function setPaymentStatusAttribute($value): void
    {
        $this->attributes['order_payment_status'] = $value;
        $this->attributes['payment_status'] = $value === 'paid' ? 1 : 0;
    }

    public function syncInvoiceAttributes(): void
    {
        $this->source = 'ecommerce';
        $this->type = in_array($this->order_status, ['pending', 'cancelled'], true) ? 'draft' : 'sale';
        if ($this->order_status === 'returned' && (float) $this->return_amount <= 0) {
            $this->type = 'draft';
        }
        $this->invoice_no = $this->order_no;
        $this->customer_id = $this->user_id;
        $this->date = $this->placed_at?->format('Y-m-d') ?? now()->toDateString();
        $this->sub_total = (float) $this->subtotal;
        $this->tax = (float) $this->tax_amount;
        $this->tax_rate = $this->sub_total > 0 ? round($this->tax / $this->sub_total * 100, 2) : 0;
        $this->total = (float) $this->total_amount;
        $this->discount = (float) $this->coupon_discount_amount + (float) $this->group_discount_amount;
        $this->paid_amount = $this->payment_status === 'paid' ? (float) $this->total_amount : 0;
        if ($this->exists && in_array($this->payment_status, ['paid', 'refunded'], true)) {
            $transactions = Transaction::query()->where('invoice_id', $this->id);
            if ($transactions->exists()) {
                $this->paid_amount = (float) $transactions->sum('amount');
            }
        }
        $this->due_amount = in_array($this->order_status, ['cancelled', 'returned'], true)
            ? 0 : max((float) $this->total_amount - $this->paid_amount, 0);
        $this->attributes['payment_status'] = $this->payment_status === 'paid'
            || ($this->payment_status === 'refunded' && $this->paid_amount >= (float) $this->total_amount) ? 1 : 0;
        $this->change_due = max((float) $this->paid_amount - (float) $this->total_amount, 0);
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'customer_id', 'id');
    }

    public function shippingAddress()
    {
        return $this->belongsTo(UserShipping::class, 'user_shipping_id');
    }

    public function items()
    {
        return $this->hasMany(CustomerOrderItem::class, 'order_id', 'id');
    }

    public function company()
    {
        return $this->belongsTo(Company::class, 'company_id', 'company_id');
    }

    public function groupPurchase()
    {
        return $this->belongsTo(GroupPurchase::class, 'group_purchase_id', 'id');
    }

    public function returnRequests()
    {
        return $this->hasMany(OrderReturnRequest::class, 'order_id', 'id');
    }

    public function persistGatewayAttributes(array $attributes): void
    {
        $allowedColumns = collect([
            'payable_amount',
            'trx',
            'payment_payload',
            'remarks',
            'gateway_txn_id',
            'payment_status',
            'order_status',
        ])->filter(fn (string $column) => Schema::hasColumn($this->getTable(), $column));

        $payload = collect($attributes)
            ->only($allowedColumns->all())
            ->all();

        if ($payload === []) {
            return;
        }

        $this->forceFill($payload);
        $this->save();
    }
}
