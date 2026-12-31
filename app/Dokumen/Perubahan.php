<?php

namespace App\Dokumen;

use Illuminate\Support\Facades\DB;

/** Nomor urut perubahan. Layar lain menanyakan "apa yang berubah sejak nomor sekian" lalu memuat ulang bagian itu saja. */
class Perubahan
{
    private const PENGHITUNG = '*';

    /** Baris penghitung terkunci sampai selesai, jadi nomor yang lebih besar tidak pernah terlihat lebih dulu. */
    public static function catat(string $koleksi): void
    {
        DB::transaction(function () use ($koleksi) {
            DB::statement('INSERT INTO perubahan_data (koleksi, nomor) VALUES (?, 1) ON DUPLICATE KEY UPDATE nomor = nomor + 1', [self::PENGHITUNG]);
            $nomor = DB::table('perubahan_data')->where('koleksi', self::PENGHITUNG)->value('nomor');
            DB::table('perubahan_data')->upsert([['koleksi' => $koleksi, 'nomor' => $nomor]], ['koleksi'], ['nomor']);
        }, 3);
    }

    /** Semua data gym dianggap berubah, dipakai saat member pindah coach. */
    public static function catatSemua(): void
    {
        DB::table('perubahan_data')->where('koleksi', 'like', 'gym/data/%')->orderBy('koleksi')->pluck('koleksi')->each(fn ($k) => self::catat($k));
    }

    /** @return array{nomor: int, koleksi: array<int, string>} */
    public static function sejak(int $nomor): array
    {
        // Database yang baru dibuat ulang menghitung dari awal lagi.
        if ($nomor > (int) DB::table('perubahan_data')->where('koleksi', self::PENGHITUNG)->value('nomor')) {
            $nomor = 0;
        }
        $baru = DB::table('perubahan_data')->where('nomor', '>', $nomor)->orderBy('nomor')->pluck('nomor', 'koleksi');

        return ['nomor' => (int) ($baru->max() ?? $nomor), 'koleksi' => $baru->keys()->reject(self::PENGHITUNG)->values()->all()];
    }
}
