<?php

namespace App\Http\Controllers;

use App\Dokumen\Gudang;
use App\Models\TautanMember;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Halaman member: hanya data miliknya sendiri. Mengubah hanya bisa lewat login, tidak lewat tautan. */
class MemberController extends Controller
{
    public function saya(Request $r): JsonResponse
    {
        return response()->json(['isi' => Gudang::milikMember($r->user()->akunMember?->member_id)]);
    }

    /** Alamat yang bukan miliknya ditolak sebelum isinya diperiksa. */
    public function simpan(Request $r): JsonResponse
    {
        $id = $r->user()->akunMember?->member_id;
        $alamat = $r->input('alamat');
        abort_unless($id !== null && is_string($alamat) && Gudang::bolehDiisiMember($id, $alamat), 403);
        $r->validate(['isi' => 'required|array']);
        abort_unless(Gudang::simpanMilik($id, $alamat, $r->input('isi')), 403);

        return response()->json('ok');
    }

    public function tautan(Request $r): JsonResponse
    {
        $kode = $r->input('kode');
        $id = is_string($kode) && preg_match('/^[0-9a-f]{32}$/D', $kode) ? TautanMember::where('kode', $kode)->value('member_id') : null;

        return response()->json(['isi' => Gudang::milikMember($id)]);
    }
}
