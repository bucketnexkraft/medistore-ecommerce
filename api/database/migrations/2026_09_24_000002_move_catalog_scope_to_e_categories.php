<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['categories', 'brand', 'units', 'product', 'product_variants', 'variant_attributes'] as $tableName) {
            if (! Schema::hasTable($tableName) || ! Schema::hasColumn($tableName, 'e_template_id') || Schema::hasColumn($tableName, 'e_category_id')) {
                continue;
            }

            Schema::table($tableName, function (Blueprint $table) {
                $table->dropForeign(['e_template_id']);
                $table->dropColumn('e_template_id');
            });

            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                $table->foreignId('e_category_id')->nullable()->after('company_id')->constrained('e_categories')->nullOnDelete();
                if (Schema::hasColumn($tableName, 'is_demo')) {
                    $table->index(['e_category_id', 'is_demo']);
                } else {
                    $table->index('e_category_id');
                }
            });
        }
    }

    public function down(): void
    {
        // The catalog scope is intentionally kept when rolling back later migrations.
    }
};
