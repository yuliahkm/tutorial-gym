<?php

namespace App\Dokumen;

use App\Models\Member;
use Illuminate\Support\Facades\DB;

/** Pintu tunggal aplikasi ke data gym. Hak akses diperiksa sebelum sampai ke sini. */
class Gudang
{
    private const DASAR = 'gym/data/';

    /** null bila alamatnya tidak dikenal, atau milik akun lain. */
    public static function koleksi(string $alamat, ?int $user = null): ?Koleksi
    {
        if ($user !== null && $alamat === "data/users/$user") {
            return new KoleksiSetPribadi($user);
        }
        if (! str_starts_with($alamat, self::DASAR)) {
            return null;
        }
        $nama = substr($alamat, strlen(self::DASAR));
        if (preg_match('/^(asupan|ukuran|asesmen|foto)-(s[a-z0-9]{1,30})$/D', $nama, $x)) {
            return $x[1] === 'foto' ? new KoleksiFoto($x[2]) : new KoleksiCatatan($x[1], $x[2]);
        }
        if (preg_match('/^(hadir|latihan)-(\d{4}-(?:0[1-9]|1[0-2]))$/D', $nama, $x)) {
            return $x[1] === 'hadir' ? new KoleksiHadir($x[2]) : new KoleksiLatihan($x[2]);
        }

        return match ($nama) {
            'member' => new KoleksiMember,
            'nutrisi' => new KoleksiNutrisi,
            'program' => new KoleksiProgram,
            'sesi' => new KoleksiSesi,
            'bulan', 'sampah' => new KoleksiPenanda($nama),
            default => null,
        };
    }

    /** "a/b/c" menjadi ["a/b", "c"]. */
    public static function pecah(string $alamat): array
    {
        $i = (int) strrpos($alamat, '/');

        return [substr($alamat, 0, $i), substr($alamat, $i + 1)];
    }

    public static function simpan(string $alamat, array $isi, bool $ganti, ?int $user = null): bool
    {
        return self::tulis($alamat, $user, fn (Koleksi $k, string $id) => $k->simpan($id, $isi, $ganti));
    }

    public static function hapus(string $alamat, ?int $user = null): bool
    {
        return self::tulis($alamat, $user, fn (Koleksi $k, string $id) => $k->hapus($id));
    }

    private static function tulis(string $alamat, ?int $user, \Closure $f): bool
    {
        [$induk, $id] = self::pecah($alamat);
        $koleksi = $id === '' ? null : self::koleksi($induk, $user);
        if (! $koleksi) {
            return false;
        }
        DB::transaction(fn () => $f($koleksi, $id), 3);
        if (! $koleksi instanceof KoleksiSetPribadi) {
            Perubahan::catat($induk);
        }

        return true;
    }

    /** Semua data satu member untuk halaman member, hanya lihat. Null bila member tidak ada atau sudah keluar. */
    public static function milikMember(?string $id): ?array
    {
        if ($id === null || ! Member::whereKey($id)->where('keluar', false)->exists()) {
            return null;
        }
        $dok = [];
        foreach ([
            'member' => new KoleksiMember($id), 'nutrisi' => new KoleksiNutrisi($id), 'program' => new KoleksiProgram($id), 'sesi' => new KoleksiSesi,
            "asupan-$id" => new KoleksiCatatan('asupan', $id), "ukuran-$id" => new KoleksiCatatan('ukuran', $id), "asesmen-$id" => new KoleksiCatatan('asesmen', $id),
        ] as $nama => $koleksi) {
            foreach ($koleksi->baca() as $i => $isi) {
                $dok[self::DASAR."$nama/$i"] = $isi;
            }
        }
        foreach (['hadir' => new KoleksiHadir(null, $id), 'latihan' => new KoleksiLatihan(null, $id)] as $nama => $koleksi) {
            foreach ($koleksi->baca() as $tanggal => $isi) {
                $dok[self::DASAR."$nama-".substr($tanggal, 0, 7)."/$tanggal"] = $isi;
            }
        }

        return ['id' => $id, 'dok' => $dok];
    }
}
