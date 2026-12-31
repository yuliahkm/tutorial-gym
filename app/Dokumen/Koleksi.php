<?php

namespace App\Dokumen;

use App\Models\Member;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/** Satu kumpulan data seperti yang dibaca aplikasi, misalnya "hadir-2026-12", di atas tabel biasa. */
abstract class Koleksi
{
    /** Id staf bila hanya boleh menyentuh member pegangannya. Null: semua member (admin, atau data milik member sendiri). */
    public ?int $coach = null;

    protected function member(): Builder
    {
        return Member::query()->when($this->coach, fn ($q, $c) => $q->where('coach_id', $c));
    }

    /** Membatasi tabel catatan ke member yang boleh disentuh. */
    protected function batasi(Builder $kueri): Builder
    {
        return $kueri->when($this->coach, fn ($q, $c) => $q->whereIn('member_id', Member::where('coach_id', $c)->select('id')));
    }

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
