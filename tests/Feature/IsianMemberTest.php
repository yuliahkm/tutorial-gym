<?php

namespace Tests\Feature;

use App\Dokumen\Gudang;
use App\Models\AkunMember;
use Tests\TestCase;

class IsianMemberTest extends TestCase
{
    private function simpan(string $alamat, array $isi)
    {
        return $this->postJson('/api/lihat/simpan', ['alamat' => 'gym/data/'.$alamat, 'isi' => $isi]);
    }

    private function data(string $alamat): mixed
    {
        return $this->getJson('/api/lihat')->assertOk()->json('isi.dok')['gym/data/'.$alamat] ?? null;
    }

    public function test_member_mengubah_miliknya_dan_tidak_yang_lain(): void
    {
        $awal = ['n' => 'Wati', 'co' => 'Budi', 'pk' => ['2026-12' => '2'], 'rp' => [['dr' => '2026-12-01', 'sp' => '2026-12-31', 'd' => '2026-12-01']], 'st' => '2026-12-01'];
        Gudang::simpan('gym/data/member/s1', $awal, true);
        Gudang::simpan('gym/data/member/s2', ['n' => 'Andi'], true);
        AkunMember::create(['user_id' => $this->sebagai(null)->id, 'member_id' => 's1']);

        // Data diri berubah; coach, paket, masa aktif, dan status tetap seperti yang diatur staf.
        $this->simpan('member/s1', ['n' => 'Wati Baru', 'wa' => '6281234567890', 'ba' => 55.5, 'co' => 'Saya', 'x' => 1, 'st' => '', 'pk' => ['2026-12' => '1'], 'rp' => [['dr' => '2026-01-01', 'sp' => '2030-01-01']]])->assertOk();
        $m = $this->data('member/s1');
        $this->assertSame(['Wati Baru', '6281234567890', 'Budi', 0, '2026-12-01'], [$m['n'], $m['wa'], $m['co'], $m['x'], $m['st']]);
        $this->assertEquals([55.5, ['2026-12' => '2'], $awal['rp']], [$m['ba'], $m['pk'], $m['rp']]);
        $this->simpan('member/s1', ['n' => ''])->assertStatus(422);

        $this->simpan('nutrisi/s1', ['k' => 1800, 'm0' => 'Oatmeal'])->assertOk();
        $this->assertSame('Oatmeal', $this->data('nutrisi/s1')['m0']);
        $this->simpan('asupan-s1/2026-12', ['h' => ['2026-12-30' => ['k' => 1700], '2026-12-29' => ['k' => 1500]]])->assertOk();
        $this->simpan('asupan-s1/2026-12', ['h' => ['2026-12-29' => null]])->assertOk();
        $this->assertSame(['2026-12-30'], array_keys($this->data('asupan-s1/2026-12')['h']));
        $this->simpan('ukuran-s1/2026', ['h' => ['2026-12-30' => ['b' => 55, 'pr' => 70]]])->assertOk();
        $this->simpan('ukuran-s1/target', ['h' => ['target' => ['b' => 52]]])->assertOk();
        $this->assertNotNull($this->data('ukuran-s1/2026'));
        $this->assertNotNull($this->data('ukuran-s1/target'));

        foreach (['member/s2', 'nutrisi/s2', 'asupan-s2/2026-12', 'ukuran-s2/2026', 'program/s1', 'asesmen-s1/2026', 'foto-s1/2026', 'hadir-2026-12/2026-12-30', 'latihan-2026-12/2026-12-30', 'sesi/pemula', 'bulan/2026-12', 'member/', 'asupan-s1/../x', ''] as $alamat) {
            $this->simpan($alamat, ['n' => 'X', 'h' => ['s1' => '08:00']])->assertForbidden();
        }
        $this->postJson('/api/lihat/simpan', ['alamat' => ['x'], 'isi' => 1])->assertForbidden();
        $this->postJson('/api/dokumen', ['alamat' => 'gym/data/member/s1', 'isi' => ['n' => 'X']])->assertForbidden();
        $this->assertDatabaseHas('member', ['id' => 's2', 'nama' => 'Andi']);
        $this->assertDatabaseCount('kehadiran', 0);

        Gudang::simpan('gym/data/member/s1', ['x' => 1], false);
        $this->simpan('member/s1', ['n' => 'Masih'])->assertForbidden();
        $this->sebagai('staf');
        $this->simpan('member/s1', ['n' => 'Staf'])->assertForbidden();
    }
}
