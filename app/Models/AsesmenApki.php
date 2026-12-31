<?php

namespace App\Models;

use App\Models\Concerns\DariDokumen;
use Illuminate\Database\Eloquent\Model;

class AsesmenApki extends Model
{
    use DariDokumen;

    protected $table = 'asesmen_apki';

    protected $guarded = [];

    public static function peta(): array
    {
        $peta = [
            'as' => ['asesor', 'teks', 60],
            'ta' => ['tinggi_cm', 'angka', 1, 300],
            'ba' => ['berat_kg', 'angka', 1, 500],
            'lm' => ['lemak_tubuh_persen', 'angka', 2, 70],
            'dj' => ['detak_jantung_istirahat', 'angka', 30, 220],
            'st' => ['setuju', 'setuju'],
            'ct' => ['catatan', 'teks', 500],
            'w' => ['disimpan_ms', 'ms'],
        ];
        foreach (range(1, 7) as $n) {
            $peta["q$n"] = ["risiko_$n", 'pilih', ['y', 't']];
            $peta["k$n"] = ["risiko_{$n}_keterangan", 'teks', 200];
            $peta["m$n"] = ["pola_makan_$n", 'teks', 300];
        }
        foreach (range(1, 10) as $n) {
            $peta["g$n"] = $n === 5 ? ['gaya_hidup_5', 'pilih', ['rendah', 'sedang', 'tinggi']] : ["gaya_hidup_$n", 'teks', 300];
        }
        foreach (range(1, 5) as $n) {
            $peta["h$n"] = ["kesehatan_$n", 'teks', 300];
        }
        foreach (range(1, 9) as $n) {
            $peta["j$n"] = ["sendi_$n", 'ganda', ['r', 'n', 'c']];
        }
        foreach (range(1, 6) as $n) {
            $peta["p$n"] = ["pola_gerak_{$n}_pilihan", 'teks', 60];
            $peta["b$n"] = ["pola_gerak_{$n}_penilaian", 'teks', 150];
        }

        return $peta;
    }
}
