<?php

namespace App\Dokumen;

use App\Models\CatatanSet;

/** Catatan beban milik satu akun. Dokumen "tanggal_gerakan": {d, ex, s: {idSet: {kg, r, at, x}}}; x berarti dihapus. */
class KoleksiSetPribadi extends Koleksi
{
    public function __construct(private int $user) {}

    public function baca(?string $id = null): array
    {
        $hasil = [];
        foreach (CatatanSet::where('user_id', $this->user)->orderBy('tanggal')->orderBy('dicatat_ms')->get() as $r) {
            $dok = $r->tanggal.'_'.$r->gerakan;
            $hasil[$dok] ??= ['d' => $r->tanggal, 'ex' => $r->gerakan, 's' => []];
            $hasil[$dok]['s'][$r->kode] = $r->keDokumen() + ['x' => 0];
        }

        return $id === null ? $hasil : array_intersect_key($hasil, [$id => 1]);
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        [$tanggal, $gerakan] = explode('_', $id, 2) + [1 => ''];
        if (! Nilai::tanggal($tanggal) || ! preg_match('/^[a-z0-9-]{1,40}$/D', $gerakan)) {
            throw new DataTidakSah;
        }
        if ($ganti) {
            $this->hapus($id);
        }
        foreach (self::isian($isi, 's') as $kode => $set) {
            $kunci = ['user_id' => $this->user, 'kode' => (string) $kode];
            if (! preg_match('/^[\w-]{1,40}$/D', $kode) || ! is_array($set)) {
                continue;
            }
            if (! empty($set['x'])) {
                CatatanSet::where($kunci)->delete();

                continue;
            }
            $kolom = CatatanSet::keKolom($set);
            $kolom['beban_kg'] ??= 0;
            $kolom['repetisi'] ??= 0;
            CatatanSet::upsert([$kunci + ['tanggal' => $tanggal, 'gerakan' => $gerakan] + $kolom], ['user_id', 'kode'], ['tanggal', 'gerakan', ...array_keys($kolom)]);
        }
    }

    public function hapus(string $id): void
    {
        [$tanggal, $gerakan] = explode('_', $id, 2) + [1 => ''];
        CatatanSet::where('user_id', $this->user)->where('tanggal', $tanggal)->where('gerakan', $gerakan)->delete();
    }
}
