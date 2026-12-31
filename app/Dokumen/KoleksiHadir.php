<?php

namespace App\Dokumen;

use App\Models\Kehadiran;
use Illuminate\Database\Eloquent\Builder;

/** Nilai: jam datang "17:42", "-" bila hadir tanpa jam, atau "" bila batal. */
class KoleksiHadir extends KoleksiHarian
{
    protected function kueri(): Builder
    {
        return Kehadiran::query();
    }

    protected function susun(Builder $kueri): array
    {
        $hasil = [];
        foreach ($kueri->orderBy('member_id')->get(['member_id', 'tanggal', 'jam']) as $r) {
            $hasil[$r->tanggal][$r->member_id] = $r->jam === null ? '-' : substr($r->jam, 0, 5);
        }

        return $hasil;
    }

    protected function taruhNilai(string $member, string $tanggal, string $nilai): void
    {
        $kunci = ['member_id' => $member, 'tanggal' => $tanggal];
        if ($nilai === '') {
            Kehadiran::where($kunci)->delete();

            return;
        }
        self::taruh(Kehadiran::class, $kunci, ['jam' => preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $nilai) ? $nilai : null]);
    }
}
