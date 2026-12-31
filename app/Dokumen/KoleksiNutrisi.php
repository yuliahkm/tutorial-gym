<?php

namespace App\Dokumen;

use App\Models\RencanaNutrisi;

class KoleksiNutrisi extends Koleksi
{
    public function __construct(private ?string $member = null) {}

    public function baca(?string $id = null): array
    {
        return $this->batasi(RencanaNutrisi::query())->when($id ?? $this->member, fn ($q, $i) => $q->whereKey($i))->orderBy('member_id')->get()
            ->mapWithKeys(fn ($r) => [$r->member_id => $r->keDokumen()])->all();
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        if (! $this->member()->whereKey($id)->exists()) {
            return;
        }
        if (! $ganti) {
            $isi += $this->baca($id)[$id] ?? [];
        }
        self::taruh(RencanaNutrisi::class, ['member_id' => $id], RencanaNutrisi::keKolom($isi));
    }

    public function hapus(string $id): void
    {
        $this->batasi(RencanaNutrisi::whereKey($id))->delete();
    }
}
