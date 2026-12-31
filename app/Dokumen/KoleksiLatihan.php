<?php

namespace App\Dokumen;

use App\Models\Latihan;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

/**
 * Nilai berupa teks "program:sesi:gerakan=set/set,gerakan|program:sesi:..." dengan set "kg", "kgxrep", atau "kgxrep@rpe".
 * Di database dipecah menjadi latihan, latihan_gerakan, dan latihan_set.
 */
class KoleksiLatihan extends KoleksiHarian
{
    protected function kueri(): Builder
    {
        return Latihan::query();
    }

    protected function susun(Builder $kueri): array
    {
        $hasil = [];
        foreach ($kueri->with('gerakan.set')->orderBy('member_id')->orderBy('urutan')->get() as $l) {
            $gerakan = $l->gerakan->map(fn ($g) => $g->gerakan.($g->set->isEmpty() ? '' : '='.$g->set->map(
                fn ($s) => (float) $s->beban_kg.($s->repetisi ? 'x'.$s->repetisi : '').($s->rpe === null ? '' : '@'.(float) $s->rpe)
            )->implode('/')))->implode(',');
            $lama = $hasil[$l->tanggal][$l->member_id] ?? '';
            $hasil[$l->tanggal][$l->member_id] = ($lama === '' ? '' : $lama.'|')."$l->program:$l->sesi:$gerakan";
        }

        return $hasil;
    }

    protected function taruhNilai(string $member, string $tanggal, string $nilai): void
    {
        Latihan::where('member_id', $member)->where('tanggal', $tanggal)->delete();
        if ($nilai === '' || strlen($nilai) >= 20000) {
            return;
        }
        foreach (array_slice(explode('|', $nilai), 0, 50) as $i => $sesi) {
            if (! preg_match('~^([a-z]{1,20}):([A-Z]):([a-z0-9=.,@/-]{1,2000})$~D', $sesi, $x)) {
                continue;
            }
            $latihan = Latihan::create(['member_id' => $member, 'tanggal' => $tanggal, 'urutan' => $i, 'program' => $x[1], 'sesi' => $x[2], 'diubah_oleh' => Auth::id()]);
            foreach (explode(',', $x[3]) as $j => $teks) {
                [$nama, $set] = explode('=', $teks, 2) + [1 => ''];
                if (! preg_match('/^[a-z0-9-]{1,40}$/D', $nama)) {
                    continue;
                }
                $gerakan = $latihan->gerakan()->create(['urutan' => $j, 'gerakan' => $nama]);
                $baris = [];
                foreach (explode('/', $set) as $s) {
                    if (preg_match('/^(\d{1,4}(?:\.\d+)?)(?:x(\d{1,3}))?(?:@(10|[1-9](?:\.5)?))?$/D', $s, $y) && $y[1] <= 1000) {
                        $baris[] = ['urutan' => count($baris), 'beban_kg' => $y[1], 'repetisi' => (int) ($y[2] ?? 0) ?: null, 'rpe' => $y[3] ?? null];
                    }
                }
                $gerakan->set()->createMany($baris);
            }
        }
    }
}
