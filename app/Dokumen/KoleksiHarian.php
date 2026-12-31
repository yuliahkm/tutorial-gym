<?php

namespace App\Dokumen;

use Illuminate\Database\Eloquent\Builder;

/** Catatan semua member dalam satu bulan, satu dokumen per hari: {d, h: {idMember: nilai}}. */
abstract class KoleksiHarian extends Koleksi
{
    /** $bulan kosong berarti semua bulan (dipakai saat menyusun data satu member). */
    public function __construct(protected ?string $bulan = null, protected ?string $member = null) {}

    abstract protected function kueri(): Builder;

    /** @return array<string, array<string, string>> [tanggal => [idMember => nilai]] */
    abstract protected function susun(Builder $kueri): array;

    abstract protected function taruhNilai(string $member, string $tanggal, string $nilai): void;

    public function baca(?string $id = null): array
    {
        $kueri = $this->batasi($this->kueri())
            ->when($id, fn ($q) => $q->where('tanggal', $id))
            ->when(! $id && $this->bulan, fn ($q) => $q->whereBetween('tanggal', [$this->bulan.'-01', date('Y-m-t', strtotime($this->bulan.'-01'))]))
            ->when($this->member, fn ($q, $i) => $q->where('member_id', $i));
        $hasil = [];
        foreach ($this->susun($kueri) as $tanggal => $h) {
            $hasil[$tanggal] = ['d' => $tanggal, 'h' => $h];
        }
        ksort($hasil);

        return $hasil;
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        if (! Nilai::tanggal($id) || ! str_starts_with($id, $this->bulan)) {
            throw new DataTidakSah;
        }
        if ($ganti) {
            $this->hapus($id);
        }
        $h = self::isian($isi);
        // Member yang sudah dihapus atau dipegang staf lain dilewati. Barisnya dikunci supaya dua staf tidak saling menimpa.
        foreach ($this->member()->whereKey(array_map('strval', array_keys($h)))->orderBy('id')->lockForUpdate()->pluck('id') as $member) {
            $this->taruhNilai($member, $id, is_string($h[$member]) ? $h[$member] : '');
        }
    }

    public function hapus(string $id): void
    {
        $this->batasi($this->kueri())->where('tanggal', $id)->delete();
    }
}
