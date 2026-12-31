<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class BerkasFoto extends Model
{
    use HasUuids;

    protected $table = 'berkas_foto';

    protected $guarded = [];

    public function letak(): string
    {
        return 'foto/'.$this->id.'.jpg';
    }

    /** Berkas ikut terhapus bersama barisnya. */
    protected static function booted(): void
    {
        static::deleted(fn (BerkasFoto $foto) => Storage::disk('local')->delete($foto->letak()));
    }
}
