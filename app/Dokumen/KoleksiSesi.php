<?php

namespace App\Dokumen;

use App\Models\SusunanSesi;

/** Susunan sesi yang diubah staf untuk tiap program. */
class KoleksiSesi extends Koleksi
{
    public function baca(?string $id = null): array
    {
        return SusunanSesi::when($id, fn ($q) => $q->where('program', $id))->orderBy('program')->orderBy('mulai')->get()
            ->groupBy('program')->map(fn ($l) => ['h' => $l->mapWithKeys(fn ($r) => [$r->mulai => $r->susunan])->all()])->all();
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        if (! preg_match('/^[a-z]{1,20}$/D', $id)) {
            throw new DataTidakSah;
        }
        if ($ganti) {
            $this->hapus($id);
        }
        foreach (self::isian($isi) as $mulai => $teks) {
            if (! Nilai::tanggal($mulai)) {
                continue;
            }
            $susunan = is_string($teks) && strlen($teks) < 20000 ? json_decode($teks) : null;
            if ($susunan instanceof \stdClass && ($susunan->s ?? null) instanceof \stdClass) {
                self::taruh(SusunanSesi::class, ['program' => $id, 'mulai' => $mulai], ['susunan' => json_encode($susunan, JSON_UNESCAPED_UNICODE)]);
            } else {
                SusunanSesi::where('program', $id)->where('mulai', $mulai)->delete();
            }
        }
    }

    public function hapus(string $id): void
    {
        SusunanSesi::where('program', $id)->delete();
    }
}
