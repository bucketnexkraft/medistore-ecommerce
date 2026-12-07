<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('company', function (Blueprint $table) {
            if (! Schema::hasColumn('company', 'tawk_property_id')) {
                $table->string('tawk_property_id', 24)->nullable();
            }
            if (! Schema::hasColumn('company', 'tawk_widget_id')) {
                $table->string('tawk_widget_id', 64)->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('company', function (Blueprint $table) {
            foreach (['tawk_property_id', 'tawk_widget_id'] as $column) {
                if (Schema::hasColumn('company', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
