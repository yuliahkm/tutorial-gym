<?php

namespace Tests\Feature;

use App\Dokumen\Gudang;
use App\Models\AkunMember;
use App\Models\BerkasFoto;
use App\Models\Member;
use App\Models\ProfilStaf;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/** Staf hanya menyentuh member yang ia pegang. Admin menyentuh semuanya dan memilihkan coach. */
class CoachTest extends TestCase
{
    private function simpan(string $alamat, array $isi, bool $ganti = false)
    {
        return $this->postJson('/api/dokumen', ['alamat' => 'gym/data/'.$alamat, 'isi' => $isi, 'ganti' => $ganti]);
    }

    private function ganti(User $u): static
    {
        $this->flushSession();

        return $this->actingAs($u);
    }

    private function daftar(string $koleksi): array
    {
        return array_column($this->getJson('/api/dokumen?koleksi=gym/data/'.$koleksi)->assertOk()->json(), 'data', 'id');
    }

    public function test_pilihan_coach_hanya_akun_staf(): void
    {
        $vio = User::factory()->peran('staf')->create(['email' => 'vio@uji.id']);
        $iyan = User::factory()->peran('staf')->create(['email' => 'iyan@uji.id']);
        User::factory()->create(['email' => 'biasa@uji.id', 'peran' => null]);
        ProfilStaf::create(['user_id' => $vio->id, 'nama' => 'COACH VIO']);
        $admin = $this->sebagai('admin');
        $this->getJson('/api/coach')->assertExactJson(['admin' => true, 'daftar' => [['id' => $vio->id, 'nama' => 'COACH VIO'], ['id' => $iyan->id, 'nama' => 'iyan']]]);

        $this->simpan('member/s1', ['n' => 'Dewi', 'ci' => $vio->id, 'co' => 'nama palsu'], true)->assertOk();
        $this->assertSame([$vio->id, 'COACH VIO'], [$this->daftar('member')['s1']['ci'], $this->daftar('member')['s1']['co']]);
        ProfilStaf::find($vio->id)->update(['nama' => 'Vio Baru']);
        $this->assertSame('Vio Baru', $this->daftar('member')['s1']['co']);
        // Tampilan lama yang belum mengirim ci tidak menghapus coach.
        $this->simpan('member/s1', ['n' => 'Dewi', 'co' => 'x'], true)->assertOk();
        $this->assertSame($vio->id, Member::find('s1')->coach_id);
        // Bukan staf ditolak menjadi kosong; coach yang aksesnya dicabut tetap sampai diganti.
        $this->simpan('member/s2', ['n' => 'Andi', 'ci' => $admin->id], true)->assertOk();
        $this->assertNull(Member::find('s2')->coach_id);
        $vio->forceFill(['peran' => null])->save();
        $this->simpan('member/s1', ['ci' => $vio->id, 'n' => 'Dewi B'])->assertOk();
        $this->assertSame($vio->id, Member::find('s1')->coach_id);
        $this->simpan('member/s1', ['ci' => null, 'co' => ''])->assertOk();
        $this->assertSame([null, ''], [Member::find('s1')->coach_id, $this->daftar('member')['s1']['co']]);

        $this->ganti($iyan)->getJson('/api/coach')->assertExactJson(['admin' => false, 'daftar' => [['id' => $iyan->id, 'nama' => 'iyan']]]);
    }

    public function test_staf_lain_tidak_bisa_melihat_atau_mengubah(): void
    {
        Storage::fake('local');
        $vio = User::factory()->peran('staf')->create();
        $iyan = User::factory()->peran('staf')->create();
        foreach (['s1' => $vio, 's2' => $iyan, 's3' => null] as $m => $c) {
            $this->isi($m);
            Gudang::simpan("gym/data/member/$m", ['n' => "Nama $m", 'ci' => $c?->id], false);
            $foto[$m] = BerkasFoto::create(['ukuran' => 1])->id;
            Storage::disk('local')->put("foto/$foto[$m].jpg", 'x');
            Gudang::simpan("gym/data/foto-$m/2026", ['h' => ['2026-12-31d' => $foto[$m]]], false);
        }
        $awal = [Gudang::milikMember('s2'), Gudang::milikMember('s3')];
        $satu = ['hadir-2026-12' => '2026-12-30', 'latihan-2026-12' => '2026-12-30'];
        $punya = ['asupan-%s' => '2026-12', 'ukuran-%s' => '2026', 'asesmen-%s' => '2026', 'foto-%s' => '2026'];

        $this->ganti($vio);
        foreach (['member', 'nutrisi', 'program'] as $k) {
            $this->assertSame(['s1'], array_keys($this->daftar($k)), $k);
            $this->assertNotNull($this->dok("gym/data/$k/s1"));
            $this->assertNull($this->dok("gym/data/$k/s2"), $k);
        }
        foreach ($satu as $k => $d) {
            $this->assertSame(['s1'], array_keys($this->daftar($k)[$d]['h']), $k);
            $this->assertSame(['s1'], array_keys($this->dok("gym/data/$k/$d")['h']), $k);
        }
        foreach ($punya as $k => $d) {
            $this->assertArrayHasKey($d, $this->daftar(sprintf($k, 's1')));
            foreach (['s2', 's3'] as $m) {
                $this->assertSame([], $this->daftar(sprintf($k, $m)), $k);
                $this->assertNull($this->dok('gym/data/'.sprintf($k, $m)."/$d"));
            }
        }

        // Semua cara menulis dan menghapus dilewati tanpa mengubah milik staf lain.
        foreach (['s2', 's3'] as $m) {
            foreach ([true, false] as $ganti) {
                $this->simpan("member/$m", ['n' => 'Direbut', 'ci' => $vio->id], $ganti)->assertOk();
                $this->simpan("nutrisi/$m", ['k' => 1], $ganti)->assertOk();
                $this->simpan("program/$m", ['h' => ['2026-12-31' => 'ppl']], $ganti)->assertOk();
                foreach ($punya as $k => $d) {
                    $this->simpan(sprintf($k, $m)."/$d", ['h' => ['2026-12-30' => ['b' => 99, 'k' => 9]]], $ganti)->assertOk();
                }
                foreach ($satu as $k => $d) {
                    $this->simpan("$k/$d", ['h' => [$m => '', 's1' => $k === 'hadir-2026-12' ? '09:00' : 'ppl:A:squat=40x5']], $ganti)->assertOk();
                }
            }
            foreach (["member/$m", "nutrisi/$m", "program/$m", "asupan-$m/2026-12", "ukuran-$m/2026", "ukuran-$m/target", "asesmen-$m/2026", "foto-$m/2026", 'hadir-2026-12/2026-12-31', 'latihan-2026-12/2026-12-31'] as $a) {
                $this->deleteJson('/api/dokumen', ['alamat' => "gym/data/$a"])->assertOk();
            }
            $this->getJson("/api/member/$m/akun")->assertNotFound();
            $this->putJson("/api/member/$m/akun", ['email' => 'a@b.id'])->assertExactJson(['member_tidak_ada']);
            $this->deleteJson("/api/member/$m/akun")->assertNotFound();
            $this->assertEmpty($this->postJson("/api/member/$m/tautan")->assertOk()->json());
            $this->deleteJson("/api/member/$m/tautan")->assertNotFound();
            $this->getJson("/api/foto/$foto[$m]")->assertNotFound();
            $this->deleteJson("/api/foto/$foto[$m]")->assertNotFound();
        }
        $this->assertEquals($awal, [Gudang::milikMember('s2'), Gudang::milikMember('s3')]);
        $this->assertDatabaseCount('foto_member', 3);
        $this->assertSame('09:00', $this->dok('gym/data/hadir-2026-12/2026-12-30')['h']['s1']);
        $this->get("/api/foto/$foto[s1]")->assertOk();

        AkunMember::create(['user_id' => User::factory()->create(['peran' => null])->id, 'member_id' => 's2']);
        $this->getJson('/api/member/terhubung')->assertExactJson([]);

        // Member baru dari staf selalu dipegang staf itu, dan tidak bisa dialihkan sendiri.
        $this->simpan('member/s4', ['n' => 'Baru', 'ci' => $iyan->id], true)->assertOk();
        $this->assertSame($vio->id, Member::find('s4')->coach_id);

        // Admin memindahkan member: coach baru melihat, coach lama tidak, dan layar keduanya memuat ulang catatan.
        $this->ganti(User::factory()->peran('admin')->create());
        $this->assertSame(['s1', 's2', 's3', 's4'], array_keys($this->daftar('member')));
        $nomor = $this->getJson('/api/perubahan?sejak=0')->json('nomor');
        $this->simpan('member/s1', ['ci' => $iyan->id])->assertOk();
        $this->assertContains('gym/data/hadir-2026-12', $this->getJson("/api/perubahan?sejak=$nomor")->json('koleksi'));
        $this->ganti($iyan);
        $this->assertSame(['s1', 's2'], array_keys($this->daftar('member')));
        $this->ganti($vio);
        $this->assertSame(['s4'], array_keys($this->daftar('member')));
    }
}
