<?php

namespace App\Dokumen;

use App\Models\Member;
use App\Models\RencanaNutrisi;

class KoleksiNutrisi extends Koleksi
{
    public function __construct(private ?string $member = null) {}

    public function baca(?string $id = null): array
    {
        return RencanaNutrisi::when($id ?? $this->member, fn ($q, $i) => $q->whereKey($i))->orderBy('member_id')->get()
            ->mapWithKeys(fn ($r) => [$r->member_id => $r->keDokumen()])->all();
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        if (! Member::whereKey($id)->exists()) {
            return;
        }
        if (! $ganti) {
            $isi += $this->baca($id)[$id] ?? [];
        }
        self::taruh(RencanaNutrisi::class, ['member_id' => $id], RencanaNutrisi::keKolom($isi));
    }

    public function hapus(string $id): void
    {
        RencanaNutrisi::whereKey($id)->delete();
    }
}
