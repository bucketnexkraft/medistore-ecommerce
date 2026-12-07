<?php

namespace App\Services;

use App\Models\CustomerOrder;
use App\Models\CustomerOrderItem;
use App\Models\Inventory;
use App\Models\InventoryHistory;
use App\Models\InventoryItem;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\SalesChannel;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class EcommerceSaleService
{
    public function recordStockOut(CustomerOrderItem $item): void
    {
        $this->syncStockHistory($item);
        foreach ($item->stock_allocations ?? [] as $allocation) {
            $this->movement($item, $allocation, -(float) $allocation['quantity'], $item->type === 'sale'
                ? StockMovementService::TYPE_SOLD : StockMovementService::TYPE_RESERVED);
        }
    }

    public function syncStockHistory(CustomerOrderItem $item): void
    {
        // POS history's enum has no draft/reservation value. Record a sale only on activation.
        if ($item->type !== 'sale') {
            return;
        }
        foreach ($item->stock_allocations ?? [] as $allocation) {
            $quantity = (float) $allocation['quantity'];
            InventoryHistory::withoutGlobalScopes()->updateOrCreate([
                'ecommerce_invoice_item_id' => $item->id,
                'inventory_item_id' => $allocation['inventory_item_id'], 'type' => 'sale',
            ], [
                'invoice_id' => $item->invoice_id, 'company_id' => $item->company_id,
                'type' => $item->type, 'product_id' => $item->product_id,
                'inventory_id' => $allocation['inventory_id'],
                'inventory_item_id' => $allocation['inventory_item_id'],
                'quantity' => $quantity, 'unit_price' => $item->unit_price,
                'original_unit_price' => $allocation['original_unit_price'],
                'variant' => is_array($allocation['variant']) ? json_encode($allocation['variant']) : $allocation['variant'],
                'total' => round((float) $item->line_total * $quantity / (float) $item->quantity, 2),
            ]);
        }
    }

    public function recordPayment(CustomerOrder $order): void
    {
        if ($order->payment_status !== 'paid') {
            return;
        }
        DB::transaction(function () use ($order) {
            $locked = CustomerOrder::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            if ($locked->payment_status !== 'paid' || (float) $locked->total_amount <= 0) {
                return;
            }
            // The invoice lock serializes repeated gateway callbacks and admin updates.
            if (! Transaction::query()->where('invoice_id', $locked->id)->exists()) {
                Transaction::create([
                    'invoice_id' => $locked->id, 'user_id' => null,
                    'amount' => $locked->total_amount, 'payment_method' => $locked->payment_method,
                    'transaction_date' => now()->toDateString(),
                ]);
            }
        });
    }

    public function restoreStock(CustomerOrderItem $item, bool $returned = false, ?float $refundAmount = null): void
    {
        DB::transaction(function () use ($item, $returned, $refundAmount) {
            $item = CustomerOrderItem::query()->whereKey($item->id)->lockForUpdate()->firstOrFail();
            if ($item->stock_restored_at) {
                return;
            }
            // Legacy orders only recorded a single allocation. Do not invent other batches.
            $allocations = $item->stock_allocations;
            if (! $allocations) {
                $allocations = [[
                    'inventory_item_id' => $item->inventory_item_id, 'inventory_id' => $item->inventory_id,
                    'quantity' => (float) $item->quantity, 'channels' => [],
                ]];
                $channel = SalesChannel::query()->where('inventory_id', $item->inventory_item_id)
                    ->where('channel_code', 'ONLINE_STORE')->first();
                if ($channel) {
                    $allocations[0]['channels'][] = ['id' => $channel->id, 'quantity' => (float) $item->quantity];
                }
            }
            foreach ($allocations as $allocation) {
                $stock = InventoryItem::withoutGlobalScopes()->where('company_id', $item->company_id)
                    ->lockForUpdate()->find($allocation['inventory_item_id']);
                $inventory = Inventory::withoutGlobalScopes()->where('company_id', $item->company_id)
                    ->lockForUpdate()->find($allocation['inventory_id']);
                if (! $stock || ! $inventory) {
                    throw new RuntimeException('Cannot restore stock: the original inventory allocation is missing.');
                }
                $quantity = (float) $allocation['quantity'];
                $before = (float) $inventory->quantity;
                $stock->quantity = (float) $stock->quantity + $quantity;
                $stock->save();
                $inventory->quantity = $before + $quantity;
                $inventory->save();
                foreach ($allocation['channels'] ?? [] as $channelAllocation) {
                    $channel = SalesChannel::query()->where('inventory_id', $stock->id)
                        ->whereKey($channelAllocation['id'])->lockForUpdate()->first();
                    if (! $channel) {
                        throw new RuntimeException('Cannot restore stock: the original sales channel is missing.');
                    }
                    $channel->quantity = (float) $channel->quantity + (float) $channelAllocation['quantity'];
                    $channel->save();
                }
                $this->movement($item, [...$allocation, 'quantity_before' => $before,
                    'quantity_after' => (float) $inventory->quantity], $quantity, StockMovementService::TYPE_RETURNED);
            }
            $item->stock_restored_at = now();
            $item->save();
            if ($returned) {
                $this->recordReturn($item, $refundAmount ?? (float) $item->line_total);
            }
        });
    }

    private function recordReturn(CustomerOrderItem $item, float $refundAmount): void
    {
        $order = $item->order;
        $invoice = new Invoice;
        $invoice->forceFill([
            'company_id' => $item->company_id, 'customer_id' => $order->user_id,
            'source' => 'ecommerce',
            'type' => 'return', 'original_invoice_id' => $order->id,
            'invoice_no' => 'RET-'.$item->id.'-'.now()->format('YmdHis'),
            'date' => now()->toDateString(), 'qty' => -(float) $item->quantity,
            'sub_total' => -$refundAmount, 'total' => -$refundAmount,
            'return_amount' => $refundAmount, 'paid_amount' => 0, 'due_amount' => 0,
            'payment_status' => 1, 'note' => 'Ecommerce return credited to customer wallet.',
        ])->save();
        $returnItem = new InvoiceItem;
        $returnItem->forceFill([
            'invoice_id' => $invoice->id, 'company_id' => $item->company_id,
            'type' => 'return', 'date' => $invoice->date, 'product_id' => $item->product_id,
            'inventory_id' => $item->inventory_id, 'inventory_item_id' => $item->inventory_item_id,
            'original_sale_item_id' => $item->id, 'qty' => -(float) $item->quantity,
            'unit_price' => $item->unit_price, 'total' => -$refundAmount,
        ])->save();
        foreach ($item->stock_allocations ?? [[
            'inventory_id' => $item->inventory_id, 'inventory_item_id' => $item->inventory_item_id,
            'quantity' => (float) $item->quantity,
        ]] as $allocation) {
            InventoryHistory::create([
                'invoice_id' => $invoice->id, 'company_id' => $item->company_id,
                'type' => 'return', 'product_id' => $item->product_id,
                'inventory_id' => $allocation['inventory_id'], 'inventory_item_id' => $allocation['inventory_item_id'],
                'quantity' => -(float) $allocation['quantity'], 'unit_price' => $item->unit_price,
                'original_unit_price' => $allocation['original_unit_price'] ?? 0,
                'total' => -round($refundAmount * (float) $allocation['quantity'] / (float) $item->quantity, 2),
            ]);
        }
        $item->is_returned = true;
        $item->save();
        $order->return_amount = (float) $order->return_amount + $refundAmount;
        $order->save();
    }

    public function voidSale(CustomerOrder $order): void
    {
        InventoryHistory::withoutGlobalScopes()->where('invoice_id', $order->id)
            ->update(['deleted_at' => now(), 'is_deleted' => true]);
    }

    private function movement(CustomerOrderItem $item, array $allocation, float $change, string $type): void
    {
        app(StockMovementService::class)->record([
            'company_id' => $item->company_id, 'product_id' => $item->product_id,
            'inventory_id' => $allocation['inventory_id'], 'inventory_item_id' => $allocation['inventory_item_id'],
            'warehouse_id' => $allocation['warehouse_id'] ?? null, 'type' => $type,
            'quantity_change' => $change, 'quantity_before' => $allocation['quantity_before'],
            'quantity_after' => $allocation['quantity_after'],
            'reference_type' => StockMovementService::REF_INVOICE_ITEM, 'reference_id' => $item->id,
            'note' => 'Ecommerce '.$type,
        ]);
    }
}
