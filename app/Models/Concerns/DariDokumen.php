<?php

namespace App\Models\Concerns;

use App\Dokumen\Nilai;
use Illuminate\Support\Arr;

/**
 * Menerjemahkan isian aplikasi (kunci pendek) ke kolom tabel dan sebaliknya.
 * Model yang memakainya menyediakan peta(): [kunci => [kolom, jenis, ...batas]].
 */
trait DariDokumen
{
    abstract public static function peta(): array;

    /** Nilai yang tidak masuk akal menjadi kosong, supaya satu isian salah tidak menahan seluruh antrean. */
    public static function keKolom(array $isi): array
    {
        $kolom = [];
        foreach (static::peta() as $kunci => [$nama, $jenis]) {
            $kolom[$nama] = Nilai::bersih(Arr::get($isi, $kunci), $jenis, array_slice(static::peta()[$kunci], 2));
        }

        return $kolom;
    }

    public function keDokumen(): array
    {
        $isi = [];
        foreach (static::peta() as $kunci => [$nama, $jenis]) {
            Arr::set($isi, $kunci, Nilai::baca($this->getAttribute($nama), $jenis));
        }

        return $isi;
    }
}
