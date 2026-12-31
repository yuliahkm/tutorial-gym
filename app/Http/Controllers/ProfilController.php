<?php

namespace App\Http\Controllers;

use App\Models\ProfilStaf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Profil akun admin dan staf. Setiap orang hanya membaca dan mengubah profilnya sendiri. */
class ProfilController extends Controller
{
    private const MAKS_FOTO = 2 * 1024 * 1024;

    public function lihat(Request $r): JsonResponse
    {
        return response()->json($this->bentuk($this->milik($r)));
    }

    public function simpan(Request $r): JsonResponse
    {
        $r->merge(['nama' => is_string($r->input('nama')) ? Str::squish($r->input('nama')) : null]);
        $v = validator($r->all(), [
            'nama' => 'required|string|min:2|max:60',
            'jk' => 'nullable|in:L,P',
            'tl' => 'nullable|date_format:Y-m-d|after_or_equal:1900-01-01|before_or_equal:tomorrow',
            'wa' => ['nullable', 'string', 'regex:/^[1-9][0-9]{7,14}$/D'],
            'pengalaman' => 'nullable|string|max:1000',
            'sertifikasi' => 'nullable|string|max:1000',
            'spesialisasi' => 'nullable|array|max:15',
            'spesialisasi.*' => 'required|string|max:40',
        ]);
        if ($v->fails()) {
            return response()->json(['kode' => 'tidak_valid'], 422);
        }
        $d = $v->validated();
        $profil = ProfilStaf::updateOrCreate(['user_id' => $r->user()->id], [
            'nama' => $d['nama'], 'jenis_kelamin' => ($d['jk'] ?? '') ?: null, 'tanggal_lahir' => ($d['tl'] ?? '') ?: null, 'whatsapp' => ($d['wa'] ?? '') ?: null,
            'pengalaman' => trim($d['pengalaman'] ?? '') ?: null, 'sertifikasi' => trim($d['sertifikasi'] ?? '') ?: null,
            'spesialisasi' => collect($d['spesialisasi'] ?? [])->map(fn ($s) => Str::squish($s))->filter()->unique()->values()->all(),
        ]);

        return response()->json($this->bentuk($profil));
    }

    /** Badan permintaan adalah berkas JPEG-nya langsung. Profil harus sudah pernah disimpan. */
    public function unggahFoto(Request $r): JsonResponse
    {
        $isi = $r->getContent();
        abort_if(strlen($isi) > self::MAKS_FOTO, 413);
        abort_unless((@getimagesizefromstring($isi)['mime'] ?? '') === 'image/jpeg', 422);
        $profil = $this->milik($r);
        abort_unless($profil, 422);

        $lama = $profil->letakFoto();
        $profil->foto = (string) Str::uuid();
        abort_unless(Storage::disk('local')->put($profil->letakFoto(), $isi), 500);
        $profil->save();
        $this->buang($lama);

        return response()->json($this->bentuk($profil));
    }

    public function foto(Request $r): StreamedResponse
    {
        $letak = $this->milik($r)?->letakFoto();
        abort_unless($letak && Storage::disk('local')->exists($letak), 404);

        return Storage::disk('local')->response($letak, null, ['Content-Type' => 'image/jpeg', 'Cache-Control' => 'private, no-cache']);
    }

    public function hapusFoto(Request $r): JsonResponse
    {
        $profil = $this->milik($r);
        $lama = $profil?->letakFoto();
        $profil?->update(['foto' => null]);
        $this->buang($lama);

        return response()->json($this->bentuk($profil));
    }

    private function milik(Request $r): ?ProfilStaf
    {
        return ProfilStaf::find($r->user()->id);
    }

    private function buang(?string $letak): void
    {
        if ($letak) {
            Storage::disk('local')->delete($letak);
        }
    }

    private function bentuk(?ProfilStaf $p): array
    {
        return ['nama' => (string) $p?->nama, 'jk' => (string) $p?->jenis_kelamin, 'tl' => (string) $p?->tanggal_lahir, 'wa' => (string) $p?->whatsapp,
            'pengalaman' => (string) $p?->pengalaman, 'sertifikasi' => (string) $p?->sertifikasi, 'spesialisasi' => $p?->spesialisasi ?? [], 'foto' => $p?->foto];
    }
}
