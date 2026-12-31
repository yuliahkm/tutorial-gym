<?php

namespace App\Dokumen;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/** Satu kumpulan data seperti yang dibaca aplikasi, misalnya "hadir-2026-12", di atas tabel biasa. */
abstract class Koleksi
{
    /** @return array<string, array> isi tiap dokumen menurut id-nya; hanya satu bila $id diisi */
    abstract public function baca(?string $id = null): array;

    /** $ganti: isi lama diganti seluruhnya. Selain itu hanya bagian yang dikirim yang berubah. */
    abstract public function simpan(string $id, array $isi, bool $ganti): void;

    abstract public function hapus(string $id): void;

    protected static function isian(array $isi, string $kunci = 'h'): array
    {
        return is_array($isi[$kunci] ?? null) ? $isi[$kunci] : [];
    }

    /** Objek kosong harus tetap {} di JSON, bukan []. */
    protected static function objek(array $a): array|\stdClass
    {
        return $a ?: new \stdClass;
    }

    /** @param class-string<Model> $model */
    protected static function taruh(string $model, array $kunci, array $kolom): void
    {
        $kolom['diubah_oleh'] = Auth::id();
        $model::upsert([$kunci + $kolom], array_keys($kunci), array_keys($kolom));
    }
}
