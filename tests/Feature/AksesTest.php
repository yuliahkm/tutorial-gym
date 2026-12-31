<?php

namespace Tests\Feature;

use App\Dokumen\Gudang;
use App\Models\AkunMember;
use App\Models\BerkasFoto;
use App\Models\Pendaftaran;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AksesTest extends TestCase
{
    private function jpeg(): string
    {
        ob_start();
        imagejpeg(imagecreatetruecolor(8, 8));

        return ob_get_clean();
    }

    public function test_halaman_terbuka(): void
    {
        $this->get('/')->assertOk()->assertSee('id="v-list"', false)->assertHeader('X-Frame-Options', 'DENY');
        $this->get('/daftar')->assertOk()->assertSee('Kirim pendaftaran');
    }

    /** Setiap alamat api yang bukan untuk umum menolak pengunjung, member, dan akun yang belum disetujui. */
    public function test_alamat_staf_tertutup_untuk_selain_staf(): void
    {
        $rute = collect(Route::getRoutes())->flatMap(fn ($r) => array_map(fn ($m) => [$m, preg_replace('/\{\w+\}/', '1', $r->uri())], array_diff($r->methods(), ['HEAD'])))->filter(fn ($r) => str_starts_with($r[1], 'api/'));
        $staf = $rute->reject(fn ($r) => in_array($r, [['GET', 'api/saya'], ['POST', 'api/masuk'], ['POST', 'api/daftar'], ['POST', 'api/pendaftaran'], ['POST', 'api/lihat'], ['POST', 'api/keluar'], ['POST', 'api/sandi'], ['GET', 'api/lihat']], true));
        $this->assertGreaterThan(20, $staf->count());
        foreach ($staf as [$m, $u]) {
            $this->json($m, $u)->assertUnauthorized();
        }
        Gudang::simpan('gym/data/member/s1', ['n' => 'Dewi'], true);
        AkunMember::create(['user_id' => $this->sebagai(null)->id, 'member_id' => 's1']);
        foreach ($staf as [$m, $u]) {
            $this->assertContains($this->json($m, $u)->status(), [403, 404], $u);
        }
        $this->sebagai(null);
        foreach ($staf as [$m, $u]) {
            $this->assertContains($this->json($m, $u)->status(), [403, 404], $u);
        }
        $this->sebagai('staf');
        $this->getJson('/api/staf')->assertForbidden();
        $this->postJson('/api/staf', ['email' => 'a@b.id'])->assertForbidden();
        $this->deleteJson('/api/staf/1')->assertForbidden();
    }

    public function test_daftar_lalu_disetujui(): void
    {
        $kirim = fn (string $email, string $jenis) => $this->postJson('/api/daftar', ['email' => $email, 'password' => 'rahasia123', 'jenis' => $jenis, 'peran' => 'admin']);
        $kirim('Calon@Uji.id', 'staf')->assertOk()->assertJsonPath('akun.peran', null)->assertJsonPath('akun.menunggu', 'staf');
        $kirim('calon@uji.id', 'staf')->assertStatus(422)->assertJsonPath('kode', 'sudah_ada');
        $kirim('bukan email', 'staf')->assertJsonPath('kode', 'email_tidak_sah');
        $this->postJson('/api/daftar', ['email' => 'x@uji.id', 'password' => 'pendek', 'jenis' => 'staf'])->assertStatus(422);
        $kirim('wati@uji.id', 'member')->assertOk();
        $this->assertSame(0, User::whereNotNull('peran')->count());

        Gudang::simpan('gym/data/member/s1', ['n' => 'Wati'], true);
        $calon = User::firstWhere('email', 'calon@uji.id');
        $staf = $this->sebagai('staf');
        Gudang::simpan('gym/data/member/s1', ['ci' => $staf->id], false);
        $this->getJson('/api/permintaan')->assertJsonPath('*.email', ['wati@uji.id']);
        $this->postJson("/api/permintaan/$calon->id/tolak")->assertOk();
        $this->assertFalse($calon->permintaan()->first()->ditolak, 'staf biasa tidak bisa menolak calon staf');
        $this->putJson('/api/member/s1/akun', ['email' => 'WATI@uji.id'])->assertExactJson(['ok']);
        $this->getJson('/api/member/s1/akun')->assertJson(['email' => 'wati@uji.id']);
        $this->putJson('/api/member/s9/akun', ['email' => 'wati@uji.id'])->assertExactJson(['member_tidak_ada']);

        $admin = $this->sebagai('admin');
        $this->getJson('/api/permintaan')->assertJsonPath('*.email', ['calon@uji.id']);
        $this->postJson('/api/staf', ['email' => 'calon@uji.id'])->assertExactJson(['ok']);
        $this->postJson('/api/staf', ['email' => 'calon@uji.id'])->assertExactJson(['sudah']);
        $this->postJson('/api/staf', ['email' => 'tidak@ada.id'])->assertExactJson(['tidak_ada']);
        $this->getJson('/api/permintaan')->assertExactJson([]);
        $this->putJson('/api/member/s1/akun', ['email' => 'calon@uji.id'])->assertExactJson(['staf']);
        $this->deleteJson("/api/staf/$admin->id")->assertForbidden();
        $this->deleteJson("/api/staf/$calon->id")->assertOk();
        $this->assertNull($calon->fresh()->peran);
    }

    public function test_masuk_dan_batas_percobaan(): void
    {
        $u = User::factory()->peran('staf')->create(['email' => 'budi@uji.id']);
        $this->postJson('/api/masuk', ['email' => 'budi@uji.id', 'password' => 'salah'])->assertStatus(422)->assertJsonPath('kode', 'salah');
        $this->postJson('/api/masuk', ['email' => ' BUDI@uji.id', 'password' => 'rahasia123'])->assertOk()->assertJsonPath('akun.peran', 'staf');
        $this->assertAuthenticatedAs($u);
        $this->postJson('/api/sandi', ['password' => 'rahasia123'])->assertJsonPath('kode', 'sama');
        $this->postJson('/api/sandi', ['password' => 'sandi-baru-1'])->assertOk();
        $this->getJson('/api/saya')->assertJsonPath('akun.email', 'budi@uji.id');
        $this->postJson('/api/keluar')->assertOk()->assertJsonPath('akun', null);
        $this->assertGuest();
        foreach (range(1, 6) as $i) {
            $this->postJson('/api/masuk', ['email' => 'budi@uji.id', 'password' => 'salah'])->assertStatus(422);
        }
        $this->postJson('/api/masuk', ['email' => 'budi@uji.id', 'password' => 'sandi-baru-1'])->assertStatus(429);
    }

    public function test_member_hanya_melihat_datanya_sendiri(): void
    {
        $data = $this->isi('s1');
        Gudang::simpan('gym/data/member/s2', ['n' => 'Andi Rahasia', 'wa' => '6289999999999'], true);
        Gudang::simpan('gym/data/hadir-2026-12/2026-12-30', ['h' => ['s2' => '08:00']], false);
        Gudang::simpan('gym/data/hadir-2026-10/2026-10-01', ['h' => ['s2' => '08:00']], false);

        AkunMember::create(['user_id' => $this->sebagai(null)->id, 'member_id' => 's1']);
        $r = $this->getJson('/api/lihat')->assertOk();
        $this->assertSame('s1', $r->json('isi.id'));
        $this->assertCount(count($data), $r->json('isi.dok'));
        $this->assertSame(['s1' => '17:42'], $r->json('isi.dok')['gym/data/hadir-2026-12/2026-12-30']['h']);
        $this->assertStringNotContainsString('s2', $r->getContent());
        $this->assertStringNotContainsString('Rahasia', $r->getContent());

        $this->sebagai('admin');
        $kode = $this->postJson('/api/member/s1/tautan')->json();
        $this->assertMatchesRegularExpression('/^[0-9a-f]{32}$/', $kode);
        $this->assertSame($kode, $this->postJson('/api/member/s1/tautan')->json());
        $baru = $this->postJson('/api/member/s1/tautan', ['baru' => true])->json();
        $lihat = fn ($k) => $this->postJson('/api/lihat', ['kode' => $k])->assertOk()->json('isi.id');
        $this->assertSame([null, 's1', null, null], [$lihat($kode), $lihat($baru), $lihat(''), $lihat(['x'])]);
        Gudang::simpan('gym/data/member/s1', ['x' => 1], false);
        $this->assertNull($lihat($baru), 'member yang keluar tidak bisa melihat lagi');
        Gudang::simpan('gym/data/member/s1', ['x' => 0], false);
        $this->assertSame('s1', $lihat($baru), 'tautan tetap ada setelah data member diedit');
        $this->deleteJson('/api/member/s1/tautan')->assertOk();
        $this->assertNull($lihat($baru));
        $this->assertDatabaseCount('akun_member', 1);
        $this->deleteJson('/api/dokumen', ['alamat' => 'gym/data/member/s1']);
        $this->assertDatabaseCount('akun_member', 0);
    }

    public function test_pendaftaran_mandiri(): void
    {
        $p = ['nama' => '  Sari   Baru ', 'wa' => '6281234567890', 'jk' => 'P', 'tl' => '1998-05-01', 'wali' => '', 'ta' => 158.5, 'ba' => null, 'pk' => '2', 'rk' => 'Asma', 'rc' => '', 'setuju' => true];
        $kirim = fn (array $x = []) => $this->postJson('/api/pendaftaran', array_merge($p, $x))->assertOk()->json();
        $this->assertSame('ok', $kirim());
        $this->assertSame('ok', $kirim(['nama' => 'sari baru']), 'kiriman ganda dijawab sama');
        $this->assertDatabaseCount('pendaftaran', 1);
        $muda = today()->subYears(17)->format('Y-m-d');
        foreach ([['nama' => 'S'], ['wa' => '0812'], ['jk' => 'X'], ['tl' => '1800-01-01'], ['tl' => '2026-02-31'], ['ta' => 50], ['ba' => 999], ['pk' => '4'], ['rk' => str_repeat('a', 501)], ['setuju' => false], ['tl' => $muda], ['nama' => ['x']]] as $x) {
            $this->assertSame('tidak_valid', $kirim($x), json_encode($x));
        }
        $this->assertSame('ok', $kirim(['nama' => 'Adik', 'tl' => $muda, 'wali' => 'Ibu Sari']));

        $a = $this->sebagai('staf');
        $l = $this->getJson('/api/pendaftaran')->assertOk()->json();
        $this->assertSame(['Sari Baru', 'Adik'], array_column($l, 'nama'));
        $this->assertEquals(['jk' => 'P', 'tl' => '1998-05-01', 'ta' => 158.5, 'ba' => null, 'pk' => '2', 'rk' => 'Asma', 'rc' => '', 'wali' => ''], $l[0]['data']);
        $klaim = "/api/pendaftaran/{$l[0]['id']}/klaim";
        $this->postJson($klaim)->assertOk()->assertContent('true');
        $this->postJson($klaim)->assertOk()->assertContent('true');
        $this->sebagai('staf');
        $this->postJson($klaim)->assertOk()->assertContent('false');
        $this->travel(11)->minutes();
        $this->postJson($klaim)->assertOk()->assertContent('true');
        $this->deleteJson('/api/pendaftaran/'.$l[0]['id'])->assertOk();
        $this->postJson($klaim)->assertOk()->assertContent('false');
        $this->assertSame(1, Pendaftaran::count());
        for ($i = 0; $i < 39; $i++) {
            Pendaftaran::create(['nama' => "N$i", 'whatsapp' => '628123456789', 'jenis_kelamin' => 'L', 'tanggal_lahir' => '1990-01-01', 'paket' => 1]);
        }
        $this->travelBack();
        $this->travel(12)->minutes();
        $this->assertSame('penuh', $kirim(['nama' => 'Terlambat']));
    }

    public function test_foto_tertutup_dan_ikut_terhapus(): void
    {
        Storage::fake('local');
        $this->sebagai('admin');
        Gudang::simpan('gym/data/member/s1', ['n' => 'Dewi'], true);
        $unggah = fn (string $isi) => $this->call('POST', '/api/foto', [], [], [], ['CONTENT_TYPE' => 'image/jpeg', 'HTTP_ACCEPT' => 'application/json'], $isi);
        $unggah('<?php echo 1;')->assertStatus(422);
        $unggah(str_repeat('a', 5 * 1024 * 1024 + 1))->assertStatus(413);
        $id = $unggah($this->jpeg())->assertOk()->json('id');
        $id2 = $unggah($this->jpeg())->json('id');
        $this->postJson('/api/dokumen', ['alamat' => 'gym/data/foto-s1/2026', 'isi' => ['h' => ['2026-12-31d' => $id, '2026-12-31s' => $id2, '2026-12-31b' => 'lokal-abc']]])->assertOk();
        $this->assertSame(['2026-12-31d' => $id, '2026-12-31s' => $id2], $this->dok('gym/data/foto-s1/2026')['h']);
        $this->get("/api/foto/$id")->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->deleteJson("/api/foto/$id2")->assertOk();
        $this->assertSame(['2026-12-31d' => $id], $this->dok('gym/data/foto-s1/2026')['h']);
        $this->sebagai(null);
        $this->getJson("/api/foto/$id")->assertForbidden();
        $this->sebagai('admin');
        $this->deleteJson('/api/dokumen', ['alamat' => 'gym/data/member/s1'])->assertOk();
        $this->assertSame([0, []], [BerkasFoto::count(), Storage::disk('local')->allFiles()]);
    }

    public function test_perintah_admin(): void
    {
        $this->artisan('gym:admin', ['email' => 'Admin@Uji.id'])->expectsQuestion('Kata sandi baru (minimal 8 karakter, tidak terlihat saat diketik)', 'rahasia-admin')->expectsQuestion('Ulangi kata sandi', 'rahasia-admin')->assertSuccessful();
        $this->postJson('/api/masuk', ['email' => 'admin@uji.id', 'password' => 'rahasia-admin'])->assertOk()->assertJsonPath('akun.peran', 'admin');
        $this->artisan('gym:admin', ['email' => 'admin@uji.id'])->expectsQuestion('Kata sandi baru (minimal 8 karakter, tidak terlihat saat diketik)', 'pendek')->assertFailed();
    }
}
