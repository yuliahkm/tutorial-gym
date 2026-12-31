<?php

namespace App\Http\Controllers;

use App\Models\BerkasFoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Foto perkembangan: tertutup untuk umum, hanya staf. */
class FotoController extends Controller
{
    private const MAKS = 5 * 1024 * 1024;

    /** Badan permintaan adalah berkas JPEG-nya langsung. */
    public function unggah(Request $r): JsonResponse
    {
        $isi = $r->getContent();
        abort_if(strlen($isi) > self::MAKS, 413);
        abort_unless((@getimagesizefromstring($isi)['mime'] ?? '') === 'image/jpeg', 422);

        $foto = DB::transaction(function () use ($r, $isi) {
            $foto = BerkasFoto::create(['ukuran' => strlen($isi), 'diunggah_oleh' => $r->user()->id]);
            abort_unless(Storage::disk('local')->put($foto->letak(), $isi), 500);

            return $foto;
        });

        return response()->json(['id' => $foto->id]);
    }

    public function lihat(BerkasFoto $foto): StreamedResponse
    {
        abort_unless(Storage::disk('local')->exists($foto->letak()), 404);

        return Storage::disk('local')->response($foto->letak(), null, ['Content-Type' => 'image/jpeg', 'Cache-Control' => 'private, max-age=86400']);
    }

    public function hapus(string $foto): JsonResponse
    {
        BerkasFoto::find($foto)?->delete();

        return response()->json('ok');
    }
}
