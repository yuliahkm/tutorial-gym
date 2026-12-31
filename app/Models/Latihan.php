<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Latihan extends Model
{
    protected $table = 'latihan';

    protected $guarded = [];

    public function gerakan(): HasMany
    {
        return $this->hasMany(LatihanGerakan::class)->orderBy('urutan');
    }
}
