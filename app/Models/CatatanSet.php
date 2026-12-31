<?php

namespace App\Models;

use App\Models\Concerns\DariDokumen;
use Illuminate\Database\Eloquent\Model;

class CatatanSet extends Model
{
    use DariDokumen;

    protected $table = 'catatan_set';

    protected $guarded = [];

    public static function peta(): array
    {
        return [
            'kg' => ['beban_kg', 'angka', 0, 99999],
            'r' => ['repetisi', 'angka', 0, 99999],
            'at' => ['dicatat_ms', 'ms'],
        ];
    }
}
