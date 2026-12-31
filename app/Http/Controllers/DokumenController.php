<?php

namespace App\Http\Controllers;

use App\Dokumen\Gudang;
use App\Dokumen\Perubahan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Data gym untuk staf. Staf biasa hanya mendapat member yang ia pegang, admin semuanya. */
class DokumenController extends Controller
{
    public function index(Request $r): JsonResponse
    {
        $koleksi = Gudang::koleksi($r->validate(['koleksi' => 'required|string|max:200'])['koleksi'], $r->user()) ?? abort(403);
        $dok = [];
        foreach ($koleksi->baca() as $id => $isi) {
            $dok[] = ['id' => (string) $id, 'data' => $isi];
        }

        return response()->json($dok);
    }

    public function show(Request $r): JsonResponse
    {
        [$induk, $id] = Gudang::pecah($r->validate(['alamat' => 'required|string|max:200'])['alamat']);
        $koleksi = Gudang::koleksi($induk, $r->user()) ?? abort(403);
        $dok = $koleksi->baca($id);

        return response()->json(['data' => $dok[$id] ?? null]);
    }

    public function simpan(Request $r): JsonResponse
    {
        $data = $r->validate(['alamat' => 'required|string|max:200', 'isi' => 'present|array', 'ganti' => 'boolean']);
        abort_unless(Gudang::simpan($data['alamat'], $r->input('isi'), $r->boolean('ganti'), $r->user()), 403);

        return response()->json('ok');
    }

    public function hapus(Request $r): JsonResponse
    {
        $data = $r->validate(['alamat' => 'required|string|max:200']);
        abort_unless(Gudang::hapus($data['alamat'], $r->user()), 403);

        return response()->json('ok');
    }

    public function perubahan(Request $r): JsonResponse
    {
        return response()->json(Perubahan::sejak(max(0, $r->integer('sejak'))));
    }
}
