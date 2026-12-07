<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CustomerOrderItem extends Model
{
    use HasFactory;

    protected $table = 'invoice_items';

    protected $fillable = [
        'order_id',
        'company_id',
        'product_id',
        'inventory_id',
        'inventory_item_id',
        'product_name',
        'product_slug',
        'product_image',
        'brand_name',
        'category_name',
        'quantity',
        'unit_price',
        'tax_rate',
        'tax_amount',
        'line_total',
        'stock_allocations',
    ];

    protected $casts = [
        'quantity' => 'decimal:2',
        'unit_price' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'line_total' => 'decimal:2',
        'stock_allocations' => 'array',
        'stock_restored_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::addGlobalScope('ecommerce', fn ($query) => $query->whereNotNull('invoice_items.order_id'));
        static::addGlobalScope('not_deleted', fn ($query) => $query->whereNull('invoice_items.deleted_at'));
        static::saving(fn (self $model) => $model->syncInvoiceAttributes());
        static::saved(fn (self $model) => app(\App\Services\EcommerceSaleService::class)->syncStockHistory($model));
    }

    public function syncInvoiceAttributes(): void
    {
        $order = $this->order;
        $this->invoice_id = $this->order_id;
        $this->type = $order?->type ?? 'sale';
        $this->date = $order?->date ?? now()->toDateString();
        $this->user_id = $order?->getRawOriginal('user_id');
        $this->qty = (float) $this->quantity;
        $this->total = (float) $this->line_total;
        $this->tax = (float) $this->tax_amount;
        $this->item_type = 'product';
        if ($allocation = ($this->stock_allocations[0] ?? null)) {
            $this->warehouse_id = $allocation['warehouse_id'] ?? null;
            $this->variant_id = is_array($allocation['variant'] ?? null) ? json_encode($allocation['variant']) : ($allocation['variant'] ?? null);
        }
    }

    public function order()
    {
        return $this->belongsTo(CustomerOrder::class, 'order_id', 'id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id', 'id');
    }

    public function inventoryItem()
    {
        return $this->belongsTo(InventoryItem::class, 'inventory_item_id', 'id');
    }

    public function inventory()
    {
        return $this->belongsTo(Inventory::class, 'inventory_id', 'id');
    }

    public function returnRequest()
    {
        return $this->hasOne(OrderReturnRequest::class, 'order_item_id', 'id');
    }
}
