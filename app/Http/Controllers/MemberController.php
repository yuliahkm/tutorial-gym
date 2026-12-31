<?php

namespace App\Http\Controllers;

use App\Dokumen\Gudang;
use App\Models\TautanMember;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Halaman member: hanya lihat, hanya data miliknya sendiri. */
class MemberController extends Controller
{
    public function saya(Request $r): JsonResponse
    {
        return response()->json(['isi' => Gudang::milikMember($r->user()->akunMember?->member_id)]);
    }

    public function tautan(Request $r): JsonResponse
    {
        $kode = $r->input('kode');
        $id = is_string($kode) && preg_match('/^[0-9a-f]{32}$/D', $kode) ? TautanMember::where('kode', $kode)->value('member_id') : null;

        return response()->json(['isi' => Gudang::milikMember($id)]);
    }
}
