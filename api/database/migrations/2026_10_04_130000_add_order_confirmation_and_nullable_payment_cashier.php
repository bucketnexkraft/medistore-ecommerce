<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Storefront and gateway payments have no POS cashier.
        Schema::table('transactions', function (Blueprint $table) {
            $table->string('user_id', 40)->nullable()->change();
        });
        Schema::table('invoices', function (Blueprint $table) {
            $table->string('call_confirmation_status', 40)->default('pending');
            $table->timestamp('call_confirmed_at')->nullable();
            $table->string('call_confirmed_by', 40)->nullable();
            $table->string('cancelled_by', 40)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->dropColumn(['call_confirmation_status', 'call_confirmed_at', 'call_confirmed_by', 'cancelled_by']);
        });
        // Existing gateway transactions may have no cashier; preserve that nullable column.
    }
};
