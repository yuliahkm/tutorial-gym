<?php

namespace App\Dokumen;

use App\Models\BerkasFoto;
use App\Models\Member;

class KoleksiMember extends Koleksi
{
    public function __construct(private ?string $member = null) {}

    public function baca(?string $id = null): array
    {
        return Member::with(['paket', 'masaAktif'])
            ->when($id ?? $this->member, fn ($q, $i) => $q->whereKey($i))
            ->orderBy('id')->get()
            ->mapWithKeys(fn (Member $m) => [$m->id => $m->keDokumen() + [
                'pk' => self::objek($m->paket->mapWithKeys(fn ($p) => [$p->mulai => (string) $p->paket])->all()),
                'rp' => $m->masaAktif->map(fn ($r) => ['dr' => $r->dari, 'sp' => $r->sampai, 'd' => (string) $r->dicatat])->all(),
            ]])->all();
    }

    public function simpan(string $id, array $isi, bool $ganti): void
    {
        if (! Member::idSah($id)) {
            throw new DataTidakSah;
        }
        if (! $ganti && $lama = $this->baca($id)[$id] ?? null) {
            $pk = (array) $lama['pk'];
            $isi += $lama;
            $isi['pk'] = self::isian($isi, 'pk') + $pk;
        }
        $kolom = Member::keKolom($isi);
        if ($kolom['nama'] === null) {
            throw new DataTidakSah;
        }
        self::taruh(Member::class, ['id' => $id], $kolom);

        $m = Member::lockForUpdate()->find($id);
        $m->paket()->delete();
        foreach (self::isian($isi, 'pk') as $mulai => $paket) {
            if (preg_match('/^\d{4}-\d\d(-\d\d)?$/D', $mulai) && in_array((string) $paket, ['1', '2', '3'], true)) {
                $m->paket()->create(['mulai' => $mulai, 'paket' => $paket]);
            }
        }
        $m->masaAktif()->delete();
        foreach (array_slice(self::isian($isi, 'rp'), -60) as $r) {
            if (is_array($r) && Nilai::tanggal($r['dr'] ?? null) && Nilai::tanggal($r['sp'] ?? null) && $r['sp'] >= $r['dr']) {
                $m->masaAktif()->create(['dari' => $r['dr'], 'sampai' => $r['sp'], 'dicatat' => Nilai::bersih($r['d'] ?? null, 'tanggal')]);
            }
        }
    }

    /** Semua catatan member ikut terhapus lewat cascade di database; berkas fotonya dihapus di sini. */
    public function hapus(string $id): void
    {
        BerkasFoto::whereIn('id', fn ($q) => $q->select('berkas_foto_id')->from('foto_member')->where('member_id', $id))->get()->each->delete();
        Member::whereKey($id)->delete();
    }
}
