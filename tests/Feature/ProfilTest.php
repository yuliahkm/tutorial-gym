<?php

namespace Tests\Feature;

use App\Models\ProfilStaf;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfilTest extends TestCase
{
    private function jpeg(): string
    {
        ob_start();
        imagejpeg(imagecreatetruecolor(8, 8));

        return ob_get_clean();
    }

    public function test_profil_disimpan_dan_hanya_milik_sendiri(): void
    {
        $isi = ['nama' => '  Budi   Coach ', 'jk' => 'L', 'tl' => '1995-04-02', 'wa' => '6281234567890', 'pengalaman' => "Trainer 2020\nCoach 2023", 'sertifikasi' => 'APKI 2024', 'spesialisasi' => ['Pemula', 'Pemula', 'Tinju']];
        $harap = ['nama' => 'Budi Coach', 'spesialisasi' => ['Pemula', 'Tinju'], 'foto' => null] + $isi;
        $this->sebagai('staf');
        $this->getJson('/api/profil')->assertOk()->assertJson(['nama' => '', 'spesialisasi' => [], 'foto' => null]);
        $this->putJson('/api/profil', $isi)->assertOk()->assertJson($harap);
        $this->postJson('/api/profil?_method=PUT', $isi)->assertOk();
        $this->getJson('/api/profil')->assertJson($harap);
        foreach ([['nama' => 'B'], ['nama' => ['x']], ['jk' => 'X'], ['tl' => '2026-02-31'], ['tl' => '1800-01-01'], ['tl' => today()->addDays(3)->format('Y-m-d')], ['wa' => '0812'], ['pengalaman' => str_repeat('a', 1001)], ['spesialisasi' => 'x'], ['spesialisasi' => [str_repeat('a', 41)]]] as $x) {
            $this->putJson('/api/profil', array_merge($isi, $x))->assertStatus(422)->assertJsonPath('kode', 'tidak_valid');
        }
        $this->getJson('/api/profil')->assertJson($harap);
        $this->putJson('/api/profil', ['nama' => 'Budi', 'jk' => '', 'tl' => '', 'wa' => '', 'spesialisasi' => []])->assertOk()->assertJson(['jk' => '', 'tl' => '', 'wa' => '', 'pengalaman' => '']);
        $this->sebagai('admin');
        $this->getJson('/api/profil')->assertJson(['nama' => '']);
        $this->assertDatabaseCount('profil_staf', 1);
    }

    public function test_foto_profil(): void
    {
        Storage::fake('local');
        $kirim = fn (string $b) => $this->call('POST', '/api/profil/foto', [], [], [], ['CONTENT_TYPE' => 'image/jpeg', 'HTTP_ACCEPT' => 'application/json'], $b);
        $u = $this->sebagai('staf');
        $kirim($this->jpeg())->assertStatus(422);
        $this->putJson('/api/profil', ['nama' => 'Budi'])->assertOk();
        $this->get('/api/profil/foto')->assertNotFound();
        $kirim('bukan foto')->assertStatus(422);
        $kirim($this->jpeg())->assertOk();
        $satu = ProfilStaf::find($u->id)->letakFoto();
        Storage::disk('local')->assertExists($satu);
        $kirim($this->jpeg())->assertOk();
        Storage::disk('local')->assertMissing($satu);
        $this->get('/api/profil/foto')->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->putJson('/api/profil', ['nama' => 'Budi Baru'])->assertOk();
        $this->assertNotNull(ProfilStaf::find($u->id)->foto, 'menyimpan data tidak menghapus foto');
        $this->deleteJson('/api/profil/foto')->assertOk()->assertJson(['foto' => null]);
        $this->assertSame([], Storage::disk('local')->allFiles('profil'));
    }
}
