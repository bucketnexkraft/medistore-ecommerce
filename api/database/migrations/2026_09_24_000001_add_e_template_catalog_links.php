<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['categories', 'brand', 'units', 'product', 'product_variants', 'variant_attributes'] as $tableName) {
            if (! Schema::hasTable($tableName) || Schema::hasColumn($tableName, 'e_category_id')) {
                continue;
            }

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
        foreach (['variant_attributes', 'product_variants', 'product', 'units', 'brand', 'categories'] as $tableName) {
            if (! Schema::hasTable($tableName) || ! Schema::hasColumn($tableName, 'e_category_id')) {
                continue;
            }

            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                if (Schema::hasColumn($tableName, 'is_demo')) {
                    $table->dropIndex($tableName . '_e_category_id_is_demo_index');
                } else {
                    $table->dropIndex($tableName . '_e_category_id_index');
                }
                $table->dropConstrainedForeignId('e_category_id');
            });
        }
    }
};

