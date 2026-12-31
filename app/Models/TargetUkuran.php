<?php

namespace App\Models;

use App\Models\Concerns\DariDokumen;
use Illuminate\Database\Eloquent\Model;

class TargetUkuran extends Model
{
    use DariDokumen;

    protected $table = 'target_ukuran';

    protected $guarded = [];

    protected $primaryKey = 'member_id';

    public $incrementing = false;

    protected $keyType = 'string';

    public static function peta(): array
    {
        return [
            'bf' => ['lemak_tubuh_persen', 'angka', 5, 60],
            'b' => ['berat_kg', 'angka', 25, 300],
            'pg' => ['pinggang_cm', 'angka', 40, 200],
            'pr' => ['perut_cm', 'angka', 40, 220],
            'dd' => ['dada_cm', 'angka', 50, 200],
            'ph' => ['paha_cm', 'angka', 25, 120],
            'pl' => ['panggul_cm', 'angka', 50, 220],
            'ln' => ['lengan_cm', 'angka', 12, 80],
            'tg' => ['tanggal_target', 'tanggal'],
            'w' => ['disimpan_ms', 'ms'],
        ];
    }
}
