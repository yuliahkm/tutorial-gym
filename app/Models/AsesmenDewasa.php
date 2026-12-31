<?php

namespace App\Models;

use App\Models\Concerns\DariDokumen;
use Illuminate\Database\Eloquent\Model;

class AsesmenDewasa extends Model
{
    use DariDokumen;

    protected $table = 'asesmen_dewasa';

    protected $guarded = [];

    public static function peta(): array
    {
        return [
            'tr' => ['trainer', 'teks', 60],
            'tj' => ['tujuan', 'ganda', ['fat', 'muscle', 'shape', 'strength', 'endurance', 'general', 'mobility']],
            'rp' => ['ada_penyakit', 'pilih', ['t', 'y']],
            'rpk' => ['penyakit', 'teks', 200],
            'cd' => ['ada_cedera', 'pilih', ['t', 'y']],
            'cdk' => ['cedera', 'teks', 200],
            'ny' => ['ada_nyeri', 'pilih', ['t', 'y']],
            'nyk' => ['lokasi_nyeri', 'teks', 200],
            'sl' => ['gerakan_sulit', 'teks', 200],
            'sq' => ['squat', 'pilih', ['baik', 'koreksi']],
            'sqc' => ['squat_catatan', 'teks', 120],
            'pu' => ['pushup_repetisi', 'bulat', 0, 300],
            'puj' => ['pushup_jenis', 'pilih', ['knee', 'standard']],
            'pl' => ['plank_detik', 'bulat', 0, 3600],
            'plc' => ['plank_catatan', 'teks', 120],
            'br' => ['balance_kanan_detik', 'bulat', 0, 600],
            'bl' => ['balance_kiri_detik', 'bulat', 0, 600],
            'bc' => ['balance_catatan', 'teks', 120],
            'ca' => ['cardio', 'pilih', ['baik', 'sedang', 'lelah']],
            'cac' => ['cardio_catatan', 'teks', 120],
            'ob' => ['observasi', 'ganda', ['kontrol', 'seimbang', 'mobilitas', 'rom', 'postur', 'lelah', 'nyeri', 'modif']],
            'oc' => ['observasi_catatan', 'teks', 500],
            'lv' => ['level', 'pilih', ['beginner', 'intermediate', 'advanced']],
            'sp' => ['split', 'pilih', ['full', 'ul', 'ppl', 'lain']],
            'spl' => ['split_lain', 'teks', 60],
            'fo' => ['fokus', 'ganda', ['strength', 'fat', 'hyper', 'mobility', 'cardio']],
            'fr' => ['frekuensi_per_minggu', 'bulat', 1, 7],
            'du' => ['durasi_menit', 'bulat', 5, 300],
            'p1' => ['prioritas_1', 'teks', 120],
            'p2' => ['prioritas_2', 'teks', 120],
            'p3' => ['prioritas_3', 'teks', 120],
            'ks' => ['kesimpulan', 'pilih', ['baik', 'adaptasi', 'khusus']],
            'ra' => ['asesmen_ulang', 'tanggal'],
            'w' => ['disimpan_ms', 'ms'],
        ];
    }
}
