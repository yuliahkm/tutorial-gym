<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LatihanGerakan extends Model
{
    protected $table = 'latihan_gerakan';

    protected $guarded = [];

    public $timestamps = false;

    public function set(): HasMany
    {
        return $this->hasMany(LatihanSet::class)->orderBy('urutan');
    }
}
