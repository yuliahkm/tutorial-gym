<?php

namespace App\Dokumen;

use App\Models\Kehadiran;
use App\Models\Latihan;
use Illuminate\Support\Facades\DB;

/** "bulan": bulan yang punya catatan, dihitung dari tabelnya. "sampah": foto yang belum berhasil dihapus. */
class KoleksiPenanda extends Koleksi
{
    public function __construct(private string $jenis) {}

    public function baca(?string $id = null): array
    {
        $isi = $this->jenis === 'sampah'
            ? DB::table('foto_sampah')->pluck('id')
            : Kehadiran::selectRaw("DATE_FORMAT(tanggal, '%Y-%m') AS b")->union(Latihan::selectRaw("DATE_FORMAT(tanggal, '%Y-%m') AS b"))->pluck('b')->sort();
        $hasil = $isi->mapWithKeys(fn ($i) => [$i => ['ada' => 1]])->all();

        return $id === null ? $hasil : array_intersect_key($hasil, [$id => 1]);
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        if ($this->jenis === 'sampah') {
            DB::table('foto_sampah')->insertOrIgnore(['id' => substr($id, 0, 64), 'created_at' => now(), 'updated_at' => now()]);
        }
    }

    public function hapus(string $id): void
    {
        if ($this->jenis === 'sampah') {
            DB::table('foto_sampah')->where('id', $id)->delete();
        }
    }
}
