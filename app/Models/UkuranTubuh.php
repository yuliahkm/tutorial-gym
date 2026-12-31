<?php

namespace App\Models;

use App\Models\Concerns\DariDokumen;
use Illuminate\Database\Eloquent\Model;

class UkuranTubuh extends Model
{
    use DariDokumen;

    protected $table = 'ukuran_tubuh';

    protected $guarded = [];

    public static function peta(): array
    {
        return [
            'jk' => ['jenis_kelamin', 'pilih', ['L', 'P']],
            't' => ['tinggi_cm', 'angka', 100, 230],
            'b' => ['berat_kg', 'angka', 25, 300],
            'pg' => ['pinggang_cm', 'angka', 40, 200],
            'pr' => ['perut_cm', 'angka', 40, 220],
            'dd' => ['dada_cm', 'angka', 50, 200],
            'ph' => ['paha_cm', 'angka', 25, 120],
            'pl' => ['panggul_cm', 'angka', 50, 220],
            'ln' => ['lengan_cm', 'angka', 12, 80],
            'w' => ['disimpan_ms', 'ms'],
        ];
    }
}
