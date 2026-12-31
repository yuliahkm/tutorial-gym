<?php

namespace App\Models;

use App\Models\Concerns\DariDokumen;
use Illuminate\Database\Eloquent\Model;

class Asupan extends Model
{
    use DariDokumen;

    protected $table = 'asupan';

    protected $guarded = [];

    public static function peta(): array
    {
        return [
            'k' => ['kalori', 'angka', 0, 12000],
            'p' => ['protein', 'angka', 0, 800],
            'l' => ['lemak', 'angka', 0, 600],
            'c' => ['karbohidrat', 'angka', 0, 1500],
            'b' => ['berat_kg', 'angka', 25, 300],
            't.k' => ['target_kalori', 'angka', 0.01, 12000],
            't.p' => ['target_protein', 'angka', 0.01, 9000],
            't.l' => ['target_lemak', 'angka', 0.01, 9000],
            't.c' => ['target_karbohidrat', 'angka', 0.01, 9000],
            'w' => ['disimpan_ms', 'ms'],
        ];
    }
}
