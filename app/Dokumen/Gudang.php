<?php

namespace App\Dokumen;

use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Pintu tunggal aplikasi ke data gym. Bila $user diisi, staf biasa hanya menyentuh member yang ia pegang. */
class Gudang
{
    private const DASAR = 'gym/data/';

    /** null bila alamatnya tidak dikenal, atau milik akun lain. */
    public static function koleksi(string $alamat, ?User $user = null): ?Koleksi
    {
        if ($user && $alamat === "data/users/$user->id") {
            return new KoleksiSetPribadi($user->id);
        }
        $koleksi = self::cari($alamat, $user);
        if ($koleksi && $user && ! $user->admin()) {
            $koleksi->coach = $user->id;
        }

        return $koleksi;
    }

    private static function cari(string $alamat, ?User $user): ?Koleksi
    {
        if (! str_starts_with($alamat, self::DASAR)) {
            return null;
        }
        $nama = substr($alamat, strlen(self::DASAR));
        if (preg_match('/^(asupan|ukuran|asesmen|foto)-(s[a-z0-9]{1,30})$/D', $nama, $x)) {
            if ($user && ! Member::pegangan($user)->whereKey($x[2])->exists()) {
                return new KoleksiKosong;
            }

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

    public static function simpan(string $alamat, array $isi, bool $ganti, ?User $user = null): bool
    {
        return self::tulis($alamat, $user, fn (Koleksi $k, string $id) => $k->simpan($id, $isi, $ganti));
    }

    public static function hapus(string $alamat, ?User $user = null): bool
    {
        return self::tulis($alamat, $user, fn (Koleksi $k, string $id) => $k->hapus($id));
    }

    private static function tulis(string $alamat, ?User $user, \Closure $f): bool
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

    /** Bagian yang boleh diubah member sendiri. Coach, paket, masa aktif, kehadiran, program, dan asesmen tetap milik staf. */
    private const ISIAN_MEMBER = ['n', 'tl', 'u', 'ud', 'jk', 'wa', 'em', 'ta', 'ba', 'rk', 'rc'];

    public static function bolehDiisiMember(string $id, string $alamat): bool
    {
        [$induk, $dok] = self::pecah($alamat);

        return match ($induk) {
            self::DASAR.'member', self::DASAR.'nutrisi' => $dok === $id,
            self::DASAR."asupan-$id" => (bool) preg_match('/^\d{4}-\d\d$/D', $dok),
            self::DASAR."ukuran-$id" => (bool) preg_match('/^(\d{4}|target)$/D', $dok),
            default => false,
        };
    }

    /** Hanya bagian yang dikirim yang berubah. False bila bukan miliknya atau sudah keluar. */
    public static function simpanMilik(string $id, string $alamat, array $isi): bool
    {
        if (! self::bolehDiisiMember($id, $alamat)) {
            return false;
        }
        if ($alamat === self::DASAR."member/$id") {
            $isi = array_intersect_key($isi, array_flip(self::ISIAN_MEMBER));
        }

        // Baris member dikunci dulu, supaya perpanjangan yang sedang disimpan staf tidak tertimpa data lama.
        return DB::transaction(fn () => Member::whereKey($id)->where('keluar', false)->lockForUpdate()->first() !== null
            && self::simpan($alamat, $isi, false), 3);
    }

    /** Semua data satu member untuk halaman member. Null bila member tidak ada atau sudah keluar. */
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
