<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Pendaftaran extends Model
{
    use HasUuids;

    protected $table = 'pendaftaran';

    protected $guarded = [];

    protected $casts = ['diproses_pada' => 'datetime', 'tinggi_cm' => 'float', 'berat_kg' => 'float'];
}
