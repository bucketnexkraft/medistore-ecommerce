<?php

namespace App\Services;

use App\Models\Inventory;
use App\Models\InventoryItem;
use App\Models\SalesChannel;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/** Shared stock mutation for POS and ecommerce. Call inside the sale transaction. */
class SaleStockService
{
    public function consume(InventoryItem $item, float $quantity, ?string $channelCode = null): array
    {
        if (DB::transactionLevel() < 1 || $quantity <= 0) {
            throw new RuntimeException('Stock consumption requires a transaction and a positive quantity.');
        }
        $inventory = Inventory::withoutGlobalScopes()->where('company_id', $item->company_id)
            ->lockForUpdate()->find($item->inventory_id);
        if (! $inventory || (float) $inventory->quantity < $quantity) {
            throw new RuntimeException('Insufficient inventory for product: '.$item->product_id);
        }
        $changed = InventoryItem::withoutGlobalScopes()->whereKey($item->id)
            ->where('company_id', $item->company_id)->where('quantity', '>=', $quantity)
            ->decrement('quantity', $quantity);
        if ($changed !== 1) {
            throw new RuntimeException('Inventory changed while placing the sale. Please try again.');
        }
        $channels = [];
        if ($channelCode) {
            $remaining = $quantity;
            foreach (SalesChannel::query()->where('inventory_id', $item->id)->where('channel_code', $channelCode)
                ->where('quantity', '>', 0)->orderBy('id')->lockForUpdate()->get() as $channel) {
                $take = min($remaining, (float) $channel->quantity);
                $channel->quantity = (float) $channel->quantity - $take;
                $channel->save();
                $channels[] = ['id' => $channel->id, 'quantity' => $take];
                $remaining -= $take;
                if ($remaining <= 0) {
                    break;
                }
            }
            if ($remaining > 0) {
                throw new RuntimeException('Insufficient '.$channelCode.' channel stock.');
            }
        }
        $before = (float) $inventory->quantity;
        $inventory->quantity = $before - $quantity;
        $inventory->save();

        return [
            'inventory_id' => $inventory->id, 'inventory_item_id' => $item->id,
            'company_id' => $item->company_id, 'warehouse_id' => $item->warehouse_id,
            'quantity' => $quantity, 'quantity_before' => $before,
            'quantity_after' => (float) $inventory->quantity, 'channels' => $channels,
            'original_unit_price' => (float) $item->price, 'variant' => $item->variant_id,
        ];
    }
}
