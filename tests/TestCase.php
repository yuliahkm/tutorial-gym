<?php

namespace Tests;

use App\Dokumen\Gudang;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    use RefreshDatabase;

    protected function sebagai(?string $peran): User
    {
        $user = User::factory()->peran($peran ?? 'staf')->create($peran ? [] : ['peran' => null]);
        $this->flushSession();
        $this->actingAs($user);

        return $user;
    }

    protected function isi(string $m = 's1'): array
    {
        $data = Data::semua($m);
        foreach ($data as $alamat => $dok) {
            $this->assertTrue(Gudang::simpan($alamat, $dok, false), $alamat);
        }

        return $data;
    }

    protected function dok(string $alamat): mixed
    {
        return $this->getJson('/api/dokumen/satu?alamat='.urlencode($alamat))->assertOk()->json('data');
    }
}
