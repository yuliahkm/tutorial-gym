<?php

namespace Tests;

/** Contoh isi tiap jenis data, persis seperti yang dikirim tampilan. */
class Data
{
    public static function semua(string $m = 's1'): array
    {
        $apki = ['w' => 1798700000003, 'as' => 'Coach B', 'ta' => 165, 'ba' => 60.25, 'lm' => 24.5, 'dj' => 72, 'st' => 'y', 'ct' => "Baris 1\nBaris 2"];
        foreach (range(1, 7) as $n) {
            $apki += ["q$n" => $n % 2 ? 'y' : 't', "k$n" => "ket $n", "m$n" => "makan $n"];
        }
        foreach (range(1, 10) as $n) {
            $apki["g$n"] = $n === 5 ? 'sedang' : "gaya $n";
        }
        foreach (range(1, 5) as $n) {
            $apki["h$n"] = "sehat $n";
        }
        foreach (range(1, 9) as $n) {
            $apki["j$n"] = ['', 'r', 'r,n', 'n,c'][$n % 4];
        }
        foreach (range(1, 6) as $n) {
            $apki += ["p$n" => "pilihan $n", "b$n" => "nilai $n"];
        }
        $lingkar = ['pg' => 78.5, 'pr' => 82, 'dd' => 90, 'ph' => 52.25, 'pl' => 96, 'ln' => null];

        return [
            "gym/data/member/$m" => ['n' => 'Dewi Uji 💪', 'x' => 0, 'tl' => '1995-02-28', 'u' => null, 'ud' => '', 'co' => 'Coach A', 'ci' => null, 'jk' => 'P', 'wa' => '6281234567890', 'em' => 'dewi@uji.id', 'ta' => 160.5, 'ba' => 55, 'rk' => 'Asma', 'rc' => '', 'st' => '2026-12-01',
                'pk' => ['2026-11' => '1', '2026-12-05' => '3'], 'rp' => [['dr' => '2026-11-01', 'sp' => '2026-11-30', 'd' => '2026-11-01'], ['dr' => '2026-12-05', 'sp' => '2027-01-04', 'd' => '']]],
            "gym/data/nutrisi/$m" => ['jk' => 'P', 'u' => 31, 'b' => 55.5, 't' => 160, 'a' => '3', 'g' => 'turun', 'x' => 1, 'man' => 0, 'k' => 1650, 'p' => 110, 'l' => 45, 'c' => 180, 'al' => 'Udang', 'm0' => ' Oatmeal ', 'm1' => 'Nasi', 'm2' => '', 'm3' => 'Apel', 'w' => 1798700000000],
            "gym/data/program/$m" => ['h' => ['2026-11-01' => 'dasar', '2026-12-10' => '', '2026-12-20' => 'ppl']],
            'gym/data/sesi/ppl' => ['h' => ['2026-12-01' => '{"s":{"A":["squat","rdl"]},"n":{"A":"Kaki & pinggul"}}']],
            'gym/data/hadir-2026-12/2026-12-30' => ['d' => '2026-12-30', 'h' => [$m => '17:42']],
            'gym/data/hadir-2026-12/2026-12-31' => ['d' => '2026-12-31', 'h' => [$m => '-']],
            'gym/data/latihan-2026-12/2026-12-30' => ['d' => '2026-12-30', 'h' => [$m => 'ppl:A:bench-press=40x10@8/42.5x8@8.5/45x6,plank=0x60,push-up|ppl:C:squat=60x5@10/60,rdl=0x12']],
            "gym/data/asupan-$m/2026-12" => ['h' => ['2026-12-30' => ['k' => 1500, 'p' => 98.5, 'l' => 0, 'c' => null, 'b' => 55.2, 't' => ['k' => 1650, 'p' => 110, 'l' => null, 'c' => 180], 'w' => 1798700000001]]],
            "gym/data/ukuran-$m/2026" => ['h' => ['2026-12-01' => ['jk' => 'P', 't' => 160, 'b' => 56] + $lingkar + ['w' => 1798700000002]]],
            "gym/data/ukuran-$m/target" => ['h' => ['target' => ['bf' => 22.5, 'b' => 52] + $lingkar + ['tg' => '2027-03-01', 'w' => 1798700000002]]],
            "gym/data/asesmen-$m/2026" => ['h' => ['2026-12-02' => ['w' => 5, 'tr' => 'Coach A', 'ra' => '2027-02-10', 'tj' => 'fat,strength', 'rp' => 'y', 'cd' => 't', 'ny' => '', 'sq' => 'koreksi', 'puj' => 'knee', 'ca' => 'sedang', 'ob' => 'kontrol,rom,nyeri', 'lv' => 'beginner', 'sp' => 'lain', 'fo' => 'hyper', 'ks' => 'adaptasi',
                'pu' => 12, 'pl' => 45, 'br' => 0, 'bl' => null, 'fr' => 3, 'du' => 60, 'rpk' => 'Asma', 'cdk' => '', 'nyk' => '', 'sl' => 'Lunge', 'sqc' => 'Lutut masuk', 'plc' => '', 'bc' => '', 'cac' => '', 'oc' => "Dua\nbaris", 'spl' => 'Bro split', 'p1' => 'Pinggul', 'p2' => '', 'p3' => '']]],
            "gym/data/asesmen-$m/apki-2026" => ['h' => ['k2026-12-03' => $apki]],
        ];
    }
}
