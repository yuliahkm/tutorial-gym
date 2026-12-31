<?php

namespace App\Dokumen;

/** Data member yang bukan pegangan staf ini: terlihat kosong, dan yang dikirim dilewati seperti member yang sudah dihapus. */
class KoleksiKosong extends Koleksi
{
    public function baca(?string $id = null): array
    {
        return [];
    }

    public function simpan(string $id, array $isi, bool $ganti): void {}

    public function hapus(string $id): void {}
}
