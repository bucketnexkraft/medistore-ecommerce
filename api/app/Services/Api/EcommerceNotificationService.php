<?php

namespace App\Services\Api;

use App\Models\Company;
use App\Models\User;
use App\Notifications\EcommerceActivity;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EcommerceNotificationService
{
    public function send(
        ?string $companyId,
        ?string $customerId,
        string $event,
        string $title,
        string $adminMessage,
        ?string $customerMessage,
        string $adminUrl,
        string $customerUrl,
        array $context = [],
    ): void {
        if (blank($companyId)) {
            return;
        }

        // Resolve recipients from the event's store, never from the current session.
        $ownerId = Company::withoutGlobalScopes()->where('company_id', $companyId)->value('user_id');
        $admins = User::withoutGlobalScopes()
            ->where('company_id', $companyId)
            ->where('status', 1)
            ->where(function ($query) use ($ownerId) {
                $query->where('role', User::ECOMMERCE_COMPANY_ROLE);
                if ($ownerId) {
                    $query->orWhere('id', $ownerId);
                }
            })
            ->get();

        foreach ($admins as $admin) {
            if (! $admin->isSuperAdmin()) {
                $this->store($admin, $companyId, $event, $title, $adminMessage, $adminUrl, $context);
            }
        }

        if ($customerId && $customerMessage !== null) {
            $customer = User::withoutGlobalScopes()
                ->where('company_id', $companyId)
                ->where('id', $customerId)
                ->first();
            if ($customer && ! $customer->isSuperAdmin() && ! $admins->contains('id', $customer->id)) {
                $this->store($customer, $companyId, $event, $title, $customerMessage, $customerUrl, $context);
            }
        }
    }

    private function store(User $recipient, string $companyId, string $event, string $title, string $message, string $url, array $context): void
    {
        $notification = new EcommerceActivity(array_merge($context, [
            'company_id' => $companyId,
            'event' => $event,
            'title' => $title,
            'message' => $message,
            'url' => $url,
        ]));

        // Database-only delivery uses the business transaction: a rollback also
        // removes its notifications, without requiring a queue worker.
        DB::table('notifications')->insert([
            'id' => (string) Str::uuid(),
            'type' => EcommerceActivity::class,
            'notifiable_type' => $recipient->getMorphClass(),
            'notifiable_id' => (string) $recipient->id,
            'data' => json_encode($notification->toArray($recipient), JSON_THROW_ON_ERROR),
            'read_at' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
