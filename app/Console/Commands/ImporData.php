<?php

namespace App\Console\Commands;

use App\Dokumen\Gudang;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('gym:impor {berkas : File cadangan (.json atau .txt)}')]
#[Description('Memasukkan data dari versi lama: hasil tombol Cadangan data, atau isi penyimpanan browser')]
class ImporData extends Command
{
    public function handle(): int
    {
        $berkas = $this->argument('berkas');
        $data = is_file($berkas) ? json_decode(preg_replace('/^\xEF\xBB\xBF/', '', file_get_contents($berkas)), true) : null;
        $isi = match (true) {
            ! is_array($data) => null,
            ($data['gym'] ?? null) === 1 && is_array($data['isi'] ?? null) => $data['isi'],
            is_array($data['M'] ?? null) => $this->dariBrowser($data),
            default => null,
        };
        if ($isi === null) {
            $this->error('File tidak ditemukan atau bukan cadangan aplikasi gym.');

            return self::FAILURE;
        }
        if (! $this->confirm(count($isi).' bagian data akan dimasukkan. Data dengan member dan tanggal yang sama akan ditimpa. Lanjutkan?', true)) {
            return self::FAILURE;
        }
        // Member lebih dulu, karena data lain menempel ke member.
        uksort($isi, fn ($a, $b) => str_starts_with($b, 'gym/data/member/') <=> str_starts_with($a, 'gym/data/member/') ?: strcmp($a, $b));
        $masuk = 0;
        $gagal = [];
        $this->withProgressBar($isi, function ($dok, $bar, $alamat) use (&$masuk, &$gagal) {
            try {
                is_array($dok) && Gudang::simpan($alamat, $dok, false) ? $masuk++ : $gagal[] = $alamat;
            } catch (\Throwable $e) {
                report($e);
                $gagal[] = $alamat;
            }
        });
        $this->newLine(2);
        $this->info("$masuk bagian data dimasukkan.");
        if ($gagal) {
            $this->warn(count($gagal).' bagian dilewati: '.implode(', ', array_slice($gagal, 0, 10)));
        }
        $this->line('Foto perkembangan tidak ada di dalam cadangan, jadi perlu diunggah ulang.');

        return $gagal ? self::FAILURE : self::SUCCESS;
    }

    /** Isi penyimpanan browser "gym1hadir" pada versi tanpa database. */
    private function dariBrowser(array $g): array
    {
        $isi = [];
        $taruh = function (string $alamat, $kunci, $nilai) use (&$isi) {
            $isi["gym/data/$alamat"]['h'][$kunci] = $nilai;
        };
        $ambil = fn (string $k) => is_array($g[$k] ?? null) ? $g[$k] : [];
        foreach (['M' => 'member', 'N' => 'nutrisi', 'G' => 'program'] as $k => $nama) {
            foreach (array_filter($ambil($k), 'is_array') as $id => $dok) {
                $isi["gym/data/$nama/$id"] = $dok;
            }
        }
        foreach (['A' => 'hadir', 'T' => 'latihan'] as $k => $nama) {
            foreach ($ambil($k) as $tanggal => $h) {
                $isi["gym/data/$nama-".substr($tanggal, 0, 7)."/$tanggal"] = ['h' => (array) $h];
            }
        }
        foreach (['I' => ['asupan', 7, ''], 'U' => ['ukuran', 4, ''], 'E' => ['asesmen', 4, ''], 'K' => ['asesmen', 4, 'k']] as $k => [$nama, $panjang, $awalan]) {
            foreach ($ambil($k) as $id => $h) {
                foreach ((array) $h as $tanggal => $v) {
                    $taruh("$nama-$id/".($awalan ? 'apki-' : '').($tanggal === 'target' ? 'target' : substr($tanggal, 0, $panjang)), $awalan.$tanggal, $v);
                }
            }
        }
        foreach ($ambil('S') as $program => $h) {
            foreach ((array) $h as $tanggal => $v) {
                $taruh("sesi/$program", $tanggal, $v ? json_encode($v) : '');
            }
        }

        return $isi;
    }
}
