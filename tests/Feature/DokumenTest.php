<?php

namespace Tests\Feature;

use App\Dokumen\Gudang;
use App\Models\LatihanSet;
use App\Models\Member;
use Illuminate\Support\Facades\DB;
use Tests\Data;
use Tests\TestCase;

class DokumenTest extends TestCase
{
    public function test_semua_jenis_data_kembali_persis_sama(): void
    {
        $this->sebagai('admin');
        foreach (Data::semua() as $alamat => $dok) {
            $this->postJson('/api/dokumen', ['alamat' => $alamat, 'isi' => $dok, 'ganti' => true])->assertOk();
            $this->assertEquals($this->rapi($dok), $this->rapi($this->dok($alamat)), $alamat);
            // Menyimpan ulang tidak menggandakan apa pun.
            $this->postJson('/api/dokumen', ['alamat' => $alamat, 'isi' => $dok, 'ganti' => false])->assertOk();
            $this->assertEquals($this->rapi($dok), $this->rapi($this->dok($alamat)), $alamat);
        }
        $this->assertDatabaseHas('kehadiran', ['member_id' => 's1', 'tanggal' => '2026-12-30', 'jam' => '17:42:00']);
        $this->assertDatabaseHas('latihan_set', ['beban_kg' => 42.5, 'repetisi' => 8, 'rpe' => 8.5]);
        $this->assertSame(7, LatihanSet::count());
    }

    /** Susunan sesi berupa teks JSON: urutan kuncinya boleh berbeda. */
    private function rapi(array $dok): array
    {
        foreach ($dok['h'] ?? [] as $k => $v) {
            if (is_string($v) && str_starts_with($v, '{')) {
                $dok['h'][$k] = json_decode($v, true);
            }
        }

        return $dok;
    }

    public function test_simpan_sebagian_tidak_menimpa_bagian_lain(): void
    {
        $this->sebagai('admin');
        $this->isi('s1');
        Gudang::simpan('gym/data/member/s2', ['n' => 'Andi'], true);
        $this->postJson('/api/dokumen', ['alamat' => 'gym/data/hadir-2026-12/2026-12-30', 'isi' => ['h' => ['s2' => '08:00']]])->assertOk();
        $this->assertSame(['s1' => '17:42', 's2' => '08:00'], $this->dok('gym/data/hadir-2026-12/2026-12-30')['h']);
        $this->postJson('/api/dokumen', ['alamat' => 'gym/data/hadir-2026-12/2026-12-30', 'isi' => ['h' => ['s1' => '']]])->assertOk();
        $this->assertSame(['s2' => '08:00'], $this->dok('gym/data/hadir-2026-12/2026-12-30')['h']);
        $this->postJson('/api/dokumen', ['alamat' => 'gym/data/asupan-s1/2026-12', 'isi' => ['h' => ['2026-12-30' => null, '2026-12-29' => ['k' => 1000]]]])->assertOk();
        $this->assertSame(['2026-12-29'], array_keys($this->dok('gym/data/asupan-s1/2026-12')['h']));
        $this->postJson('/api/dokumen', ['alamat' => 'gym/data/latihan-2026-12/2026-12-30', 'isi' => ['h' => ['s1' => '']]])->assertOk();
        $this->assertSame(0, LatihanSet::count());
    }

    public function test_nilai_aneh_tidak_membuat_error(): void
    {
        $this->sebagai('staf');
        $m = ['n' => str_repeat('N', 90), 'ta' => 9999, 'ba' => 'x', 'tl' => '2026-02-31', 'jk' => 'Z', 'u' => -5, 'wa' => ['a'], 'pk' => ['salah' => '1', '2026-12' => '9'], 'rp' => ['x', ['dr' => '2026-12-05', 'sp' => '2026-12-01']]];
        $this->postJson('/api/dokumen', ['alamat' => 'gym/data/member/s1', 'isi' => $m, 'ganti' => true])->assertOk();
        $d = $this->dok('gym/data/member/s1');
        $this->assertSame([60, null, null, '', [], []], [strlen($d['n']), $d['ta'], $d['ba'], $d['tl'], $d['pk'], $d['rp']]);
        foreach (['gym/data/ukuran-s1/2026' => ['h' => ['2026-12-01' => ['b' => 1e30], '2025-01-01' => ['b' => 50]]], 'gym/data/hadir-2026-12/2026-12-01' => ['h' => ['s1' => '99:99', 'hilang' => '-']], 'gym/data/latihan-2026-12/2026-12-01' => ['h' => ['s1' => 'ppl:A:squat=9999999x1/5000x5/40x5']], 'gym/data/program/tidakada' => ['h' => ['2026-12-01' => 'ppl']]] as $alamat => $isi) {
            $this->postJson('/api/dokumen', compact('alamat', 'isi'))->assertOk();
        }
        $this->assertSame(['s1' => 'ppl:A:squat=40x5'], $this->dok('gym/data/latihan-2026-12/2026-12-01')['h']);
        $this->assertDatabaseCount('ukuran_tubuh', 1);
        foreach (['gym/data/member/BUKAN' => ['n' => 'x'], 'gym/data/member/s9' => ['n' => ''], 'gym/data/hadir-2026-12/2026-11-01' => ['h' => []], 'gym/data/asupan-s1/2026' => ['h' => []]] as $alamat => $isi) {
            $this->postJson('/api/dokumen', compact('alamat', 'isi'))->assertStatus(422);
        }
        foreach (['gym/data/rahasia/x', 'users/1', '../env/x', 'gym/data/hadir-2026-13/2026-13-01'] as $alamat) {
            $this->postJson('/api/dokumen', ['alamat' => $alamat, 'isi' => []])->assertForbidden();
        }
    }

    public function test_hapus_member_menghapus_semua_datanya(): void
    {
        $this->sebagai('admin');
        $this->isi();
        $this->deleteJson('/api/dokumen', ['alamat' => 'gym/data/member/s1'])->assertOk();
        foreach (['member', 'paket_member', 'masa_aktif', 'kehadiran', 'latihan', 'latihan_gerakan', 'latihan_set', 'asupan', 'ukuran_tubuh', 'target_ukuran', 'asesmen_dewasa', 'asesmen_apki', 'program_member', 'rencana_nutrisi'] as $tabel) {
            $this->assertDatabaseCount($tabel, 0);
        }
        $this->assertDatabaseCount('susunan_sesi', 1);
    }

    public function test_daftar_dokumen_dan_bulan(): void
    {
        $this->sebagai('admin');
        $this->isi();
        $this->getJson('/api/dokumen?koleksi=gym/data/hadir-2026-12')->assertOk()->assertJsonPath('*.id', ['2026-12-30', '2026-12-31']);
        $this->getJson('/api/dokumen?koleksi=gym/data/hadir-2026-11')->assertOk()->assertExactJson([]);
        $this->getJson('/api/dokumen?koleksi=gym/data/bulan')->assertOk()->assertExactJson([['id' => '2026-12', 'data' => ['ada' => 1]]]);
        $this->getJson('/api/dokumen?koleksi=gym/data/asesmen-s1')->assertOk()->assertJsonPath('*.id', ['2026', 'apki-2026']);
        // Objek kosong harus {} supaya tampilan bisa membacanya.
        Gudang::simpan('gym/data/member/s2', ['n' => 'Andi'], true);
        $this->assertStringContainsString('"pk":{}', $this->getJson('/api/dokumen?koleksi=gym/data/member')->getContent());
    }

    public function test_catatan_beban_hanya_milik_akunnya(): void
    {
        $a = $this->sebagai('staf');
        $alamat = "data/users/$a->id/2026-12-31_bench-press";
        $this->postJson('/api/dokumen', ['alamat' => $alamat, 'isi' => ['s' => ['x1' => ['kg' => 42.5, 'r' => 8, 'at' => 123, 'x' => 0], 'x2' => ['kg' => 40, 'r' => 10, 'at' => 120, 'x' => 0]]]])->assertOk();
        $this->postJson('/api/dokumen', ['alamat' => $alamat, 'isi' => ['s' => ['x2' => ['kg' => 40, 'r' => 10, 'at' => 120, 'x' => 1]]]])->assertOk();
        $this->assertEquals(['d' => '2026-12-31', 'ex' => 'bench-press', 's' => ['x1' => ['kg' => 42.5, 'r' => 8, 'at' => 123, 'x' => 0]]], $this->dok($alamat));
        $this->sebagai('admin');
        $this->getJson("/api/dokumen?koleksi=data/users/$a->id")->assertForbidden();
        $this->postJson('/api/dokumen', ['alamat' => $alamat, 'isi' => ['s' => []]])->assertForbidden();
    }

    public function test_perubahan_terlihat_oleh_staf_lain(): void
    {
        $this->sebagai('staf');
        $awal = $this->getJson('/api/perubahan?sejak=0')->assertOk()->json('nomor');
        Gudang::simpan('gym/data/member/s1', ['n' => 'Dewi'], true);
        Gudang::simpan('gym/data/hadir-2026-12/2026-12-31', ['h' => ['s1' => '-']], false);
        $b = $this->getJson("/api/perubahan?sejak=$awal")->json();
        $this->assertSame(['gym/data/member', 'gym/data/hadir-2026-12'], $b['koleksi']);
        $this->getJson('/api/perubahan?sejak='.$b['nomor'])->assertExactJson(['nomor' => $b['nomor'], 'koleksi' => []]);
        $this->getJson('/api/perubahan?sejak=999')->assertJsonPath('koleksi', $b['koleksi']);
    }

    public function test_impor_cadangan_dan_penyimpanan_browser(): void
    {
        $data = Data::semua();
        $f = tempnam(sys_get_temp_dir(), 'gym');
        file_put_contents($f, json_encode(['gym' => 1, 'isi' => array_reverse($data, true)]));
        $this->artisan('gym:impor', ['berkas' => $f])->expectsConfirmation(count($data).' bagian data akan dimasukkan. Data dengan member dan tanggal yang sama akan ditimpa. Lanjutkan?', 'yes')->assertSuccessful();
        $semua = Gudang::milikMember('s1');
        $this->assertCount(count($data), $semua['dok']);

        DB::table('member')->delete();
        DB::table('susunan_sesi')->delete();
        $h = fn (string $a) => $data["gym/data/$a"]['h'];
        file_put_contents($f, json_encode(['v' => 2, 'M' => ['s1' => $data['gym/data/member/s1']], 'N' => ['s1' => $data['gym/data/nutrisi/s1'], 's2' => null], 'G' => ['s1' => $data['gym/data/program/s1']],
            'A' => ['2026-12-30' => $h('hadir-2026-12/2026-12-30'), '2026-12-31' => $h('hadir-2026-12/2026-12-31')], 'T' => ['2026-12-30' => $h('latihan-2026-12/2026-12-30')], 'I' => ['s1' => $h('asupan-s1/2026-12')],
            'U' => ['s1' => $h('ukuran-s1/2026') + $h('ukuran-s1/target')], 'E' => ['s1' => $h('asesmen-s1/2026')], 'K' => ['s1' => ['2026-12-03' => $h('asesmen-s1/apki-2026')['k2026-12-03']]], 'S' => ['ppl' => ['2026-12-01' => json_decode($h('sesi/ppl')['2026-12-01'])]], 'Q' => []]));
        $this->artisan('gym:impor', ['berkas' => $f])->expectsConfirmation(count($data).' bagian data akan dimasukkan. Data dengan member dan tanggal yang sama akan ditimpa. Lanjutkan?', 'yes')->assertSuccessful();
        $this->assertEquals($semua, Gudang::milikMember('s1'));
        $this->assertSame(1, Member::count());
        file_put_contents($f, '{"lain":1}');
        $this->artisan('gym:impor', ['berkas' => $f])->assertFailed();
        unlink($f);
    }
}
