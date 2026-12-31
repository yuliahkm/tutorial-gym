<?php

namespace App\Http\Controllers;

use App\Dokumen\Perubahan;
use App\Models\Pendaftaran;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/** Pendaftaran member mandiri dari halaman /daftar. */
class PendaftaranController extends Controller
{
    private const PER_JAM = 40;

    private const MENUNGGU = 300;

    /** Terbuka untuk umum. Jawaban: ok, tidak_valid, atau penuh. */
    public function kirim(Request $r): JsonResponse
    {
        $rapi = fn ($v) => is_string($v) ? Str::squish($v) : $v;
        $r->merge(['nama' => $rapi($r->input('nama')), 'wali' => $rapi($r->input('wali'))]);
        $v = validator($r->all(), [
            'nama' => 'required|string|min:2|max:60',
            'wa' => ['required', 'string', 'regex:/^[1-9][0-9]{7,14}$/D'],
            'jk' => 'required|in:L,P',
            'tl' => 'required|date_format:Y-m-d|after_or_equal:1900-01-01|before_or_equal:tomorrow',
            'wali' => 'nullable|string|max:60',
            'ta' => 'nullable|numeric|between:100,230',
            'ba' => 'nullable|numeric|between:25,300',
            'pk' => 'required|in:1,2,3',
            'rk' => 'nullable|string|max:500',
            'rc' => 'nullable|string|max:500',
            'setuju' => 'required|accepted',
        ]);
        if ($v->fails()) {
            return response()->json('tidak_valid');
        }
        $d = $v->validated();
        if (Carbon::parse($d['tl'])->gt(today()->subYears(18)) && mb_strlen($d['wali'] ?? '') < 2) {
            return response()->json('tidak_valid');
        }

        $hasil = Cache::lock('pendaftaran', 10)->block(5, function () use ($d) {
            if (Pendaftaran::where('created_at', '>', now()->subHour())->count() >= self::PER_JAM || Pendaftaran::count() >= self::MENUNGGU) {
                return 'penuh';
            }
            // Kiriman ganda dijawab sama, supaya tidak membocorkan siapa yang sudah mendaftar.
            Pendaftaran::createOrFirst(['whatsapp' => $d['wa'], 'nama' => $d['nama']], [
                'jenis_kelamin' => $d['jk'], 'tanggal_lahir' => $d['tl'], 'wali' => ($d['wali'] ?? '') ?: null,
                'tinggi_cm' => $d['ta'] ?? null, 'berat_kg' => $d['ba'] ?? null, 'paket' => $d['pk'],
                'riwayat_kesehatan' => trim($d['rk'] ?? '') ?: null, 'riwayat_cedera' => trim($d['rc'] ?? '') ?: null,
            ]);

            return 'ok';
        });
        if ($hasil === 'ok') {
            Perubahan::catat('pendaftaran');
        }

        return response()->json($hasil);
    }

    public function index(): JsonResponse
    {
        return response()->json(Pendaftaran::oldest()->limit(self::MENUNGGU)->get()->map(fn (Pendaftaran $p) => [
            'id' => $p->id, 'nama' => $p->nama, 'wa' => $p->whatsapp, 'dibuat' => $p->created_at->toIso8601String(),
            'data' => ['jk' => $p->jenis_kelamin, 'tl' => $p->tanggal_lahir, 'ta' => $p->tinggi_cm, 'ba' => $p->berat_kg, 'pk' => (string) $p->paket,
                'rk' => (string) $p->riwayat_kesehatan, 'rc' => (string) $p->riwayat_cedera, 'wali' => (string) $p->wali],
        ]));
    }

    /** Menandai sedang diproses, supaya dua staf tidak menerima orang yang sama. Tanda berlaku 10 menit. */
    public function klaim(Request $r, string $id): JsonResponse
    {
        $user = $r->user()->id;
        $dapat = Pendaftaran::whereKey($id)
            ->where(fn ($q) => $q->whereNull('diproses_pada')->orWhere('diproses_oleh', $user)->orWhere('diproses_pada', '<', now()->subMinutes(10)))
            ->update(['diproses_pada' => now(), 'diproses_oleh' => $user]);

        // MySQL menghitung 0 bila isinya kebetulan sama persis, misalnya ketukan ganda pada detik yang sama.
        return response()->json($dapat > 0 || Pendaftaran::whereKey($id)->where('diproses_oleh', $user)->exists());
    }

    public function hapus(string $id): JsonResponse
    {
        Pendaftaran::whereKey($id)->delete();
        Perubahan::catat('pendaftaran');

        return response()->json('ok');
    }
}
