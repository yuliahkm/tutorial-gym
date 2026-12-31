<?php

namespace App\Dokumen;

use App\Models\AsesmenApki;
use App\Models\AsesmenDewasa;
use App\Models\Asupan;
use App\Models\Member;
use App\Models\TargetUkuran;
use App\Models\UkuranTubuh;

/**
 * Catatan satu member menurut tanggal: asupan (dokumen per bulan), ukuran dan asesmen (per tahun).
 * Isi dokumen {h: {tanggal: catatan}}; catatan null berarti dihapus.
 */
class KoleksiCatatan extends Koleksi
{
    /** jenis => [awalan id dokumen, panjang periode, awalan tanggal, model] */
    private const BAGIAN = [
        'asupan' => [['', 7, '', Asupan::class]],
        'ukuran' => [['', 4, '', UkuranTubuh::class]],
        'asesmen' => [['', 4, '', AsesmenDewasa::class], ['apki-', 4, 'k', AsesmenApki::class]],
    ];

    public function __construct(private string $jenis, private string $member) {}

    public function baca(?string $id = null): array
    {
        $hasil = [];
        foreach (self::BAGIAN[$this->jenis] as [$awalan, $panjang, $k, $model]) {
            foreach ($model::where('member_id', $this->member)->orderBy('tanggal')->get() as $r) {
                $hasil[$awalan.substr($r->tanggal, 0, $panjang)]['h'][$k.$r->tanggal] = $r->keDokumen();
            }
        }
        if ($this->jenis === 'ukuran' && $target = TargetUkuran::find($this->member)) {
            $hasil['target'] = ['h' => ['target' => $target->keDokumen()]];
        }

        return $id === null ? $hasil : array_intersect_key($hasil, [$id => 1]);
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        $bagian = $this->bagian($id);
        if (! Member::whereKey($this->member)->exists()) {
            return;
        }
        if ($ganti) {
            $this->hapus($id);
        }
        foreach (self::isian($isi) as $kunci => $catatan) {
            if ($bagian === null) {
                if ($kunci === 'target') {
                    is_array($catatan) ? self::taruh(TargetUkuran::class, ['member_id' => $this->member], TargetUkuran::keKolom($catatan)) : $this->hapus($id);
                }

                continue;
            }
            [$awalan, , $k, $model] = $bagian;
            $tanggal = substr($kunci, strlen($k));
            if (! str_starts_with($kunci, $k) || ! Nilai::tanggal($tanggal) || ! str_starts_with($tanggal, substr($id, strlen($awalan)))) {
                continue;
            }
            $letak = ['member_id' => $this->member, 'tanggal' => $tanggal];
            is_array($catatan) ? self::taruh($model, $letak, $model::keKolom($catatan)) : $model::where($letak)->delete();
        }
    }

    public function hapus(string $id): void
    {
        $bagian = $this->bagian($id);
        if ($bagian === null) {
            TargetUkuran::whereKey($this->member)->delete();

            return;
        }
        $bagian[3]::where('member_id', $this->member)->where('tanggal', '>=', self::awal($periode = substr($id, strlen($bagian[0]))))->where('tanggal', '<=', self::akhir($periode))->delete();
    }

    private static function awal(string $periode): string
    {
        return $periode.(strlen($periode) === 4 ? '-01-01' : '-01');
    }

    private static function akhir(string $periode): string
    {
        return strlen($periode) === 4 ? $periode.'-12-31' : date('Y-m-t', strtotime($periode.'-01'));
    }

    /** null: dokumen target ukuran. */
    private function bagian(string $id): ?array
    {
        if ($this->jenis === 'ukuran' && $id === 'target') {
            return null;
        }
        foreach (self::BAGIAN[$this->jenis] as $b) {
            if (str_starts_with($id, $b[0]) && strlen($id) === strlen($b[0]) + $b[1] && Nilai::tanggal(self::awal(substr($id, strlen($b[0]))))) {
                return $b;
            }
        }
        throw new DataTidakSah;
    }
}
