<?php

namespace App\Dokumen;

use App\Models\ProgramMember;

/** Program latihan yang dipilih tiap member, per tanggal mulai. */
class KoleksiProgram extends Koleksi
{
    public function __construct(private ?string $member = null) {}

    public function baca(?string $id = null): array
    {
        return $this->batasi(ProgramMember::query())->when($id ?? $this->member, fn ($q, $i) => $q->where('member_id', $i))->orderBy('member_id')->orderBy('mulai')->get()
            ->groupBy('member_id')->map(fn ($l) => ['h' => $l->mapWithKeys(fn ($r) => [$r->mulai => (string) $r->program])->all()])->all();
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        if (! $this->member()->whereKey($id)->lockForUpdate()->exists()) {
            return;
        }
        if ($ganti) {
            $this->hapus($id);
        }
        foreach (self::isian($isi) as $mulai => $program) {
            if (Nilai::tanggal($mulai) && is_string($program) && preg_match('/^[a-z]{0,20}$/D', $program)) {
                self::taruh(ProgramMember::class, ['member_id' => $id, 'mulai' => $mulai], ['program' => $program ?: null]);
            }
        }
    }

    public function hapus(string $id): void
    {
        $this->batasi(ProgramMember::where('member_id', $id))->delete();
    }
}
