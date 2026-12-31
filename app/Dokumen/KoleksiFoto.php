<?php

namespace App\Dokumen;

use App\Models\BerkasFoto;
use App\Models\FotoMember;
use App\Models\Member;

/** Foto perkembangan satu member, dokumen per tahun: {h: {"2026-12-31d": idFoto}}. Huruf terakhir sisi foto. */
class KoleksiFoto extends Koleksi
{
    public function __construct(private string $member) {}

    public function baca(?string $id = null): array
    {
        $hasil = [];
        foreach (FotoMember::where('member_id', $this->member)->orderBy('tanggal')->get() as $r) {
            $hasil[substr($r->tanggal, 0, 4)]['h'][$r->tanggal.$r->sisi] = $r->berkas_foto_id;
        }

        return $id === null ? $hasil : array_intersect_key($hasil, [$id => 1]);
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        if (! Member::whereKey($this->member)->exists()) {
            return;
        }
        if ($ganti) {
            $this->hapus($id);
        }
        foreach (self::isian($isi) as $kunci => $foto) {
            $tanggal = substr($kunci, 0, 10);
            $sisi = substr($kunci, 10);
            if (! Nilai::tanggal($tanggal) || ! in_array($sisi, ['d', 's', 'b'], true)) {
                continue;
            }
            $letak = ['member_id' => $this->member, 'tanggal' => $tanggal, 'sisi' => $sisi];
            is_string($foto) && BerkasFoto::whereKey($foto)->exists()
                ? self::taruh(FotoMember::class, $letak, ['berkas_foto_id' => $foto])
                : FotoMember::where($letak)->delete();
        }
    }

    public function hapus(string $id): void
    {
        FotoMember::where('member_id', $this->member)->whereBetween('tanggal', [$id.'-01-01', $id.'-12-31'])->delete();
    }
}
