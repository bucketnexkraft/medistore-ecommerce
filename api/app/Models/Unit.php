<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Unit extends Model
{
    protected $table = 'units';

    protected $fillable = [
        'company_id',
        'unit_code',
        'unit_name',
        'base_unit',
        'operator',
        'operation_value',
        'is_active',
        'is_demo',
        'e_category_id',
    ];

    protected $casts = ['is_active' => 'boolean', 'is_demo' => 'boolean'];
}

