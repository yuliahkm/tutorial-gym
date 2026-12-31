<?php

namespace App\Http\Controllers;

use App\Dokumen\Perubahan;
use App\Models\PermintaanAkun;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

/** Jawaban gagal berupa {kode}, diterjemahkan menjadi kalimat di public/js/koneksi.js. */
class AuthController extends Controller
{
    /** Siapa yang sedang masuk, beserta token CSRF yang berlaku. */
    public function saya(Request $r): JsonResponse
    {
        return response()->json(['token' => csrf_token(), 'akun' => $this->keadaan($r->user())]);
    }

    public function masuk(Request $r): JsonResponse
    {
        $data = $r->validate(['email' => 'required|string|max:255', 'password' => 'required|string|max:200']);
        $kunci = 'masuk:'.mb_strtolower(trim($data['email'])).'|'.$r->ip();
        if (RateLimiter::tooManyAttempts($kunci, 6)) {
            return response()->json(['kode' => 'terlalu_sering'], 429);
        }
        if (! Auth::attempt(['email' => trim($data['email']), 'password' => $data['password']], true)) {
            RateLimiter::hit($kunci, 60);

            return response()->json(['kode' => 'salah'], 422);
        }
        RateLimiter::clear($kunci);
        $r->session()->regenerate();

        return $this->saya($r);
    }

    /** Mendaftar hanya membuat akun dan permintaan. Hak akses baru ada setelah disetujui staf. */
    public function daftar(Request $r): JsonResponse
    {
        $email = is_string($r->input('email')) ? mb_strtolower(trim($r->input('email'))) : '';
        $r->merge(['email' => $email]);
        if (validator($r->all(), ['email' => 'required|email:rfc|max:255'])->fails()) {
            return response()->json(['kode' => 'email_tidak_sah'], 422);
        }
        if (validator($r->all(), ['password' => 'required|string|min:8|max:72', 'jenis' => 'required|in:staf,member'])->fails()) {
            return response()->json(['kode' => 'password_tidak_sah'], 422);
        }
        if (User::where('email', $email)->exists()) {
            return response()->json(['kode' => 'sudah_ada'], 422);
        }
        $user = User::createOrFirst(['email' => $email], ['password' => $r->input('password')]);
        if (! $user->wasRecentlyCreated) {
            return response()->json(['kode' => 'sudah_ada'], 422);
        }
        PermintaanAkun::create(['user_id' => $user->id, 'jenis' => $r->input('jenis')]);
        Perubahan::catat('permintaan_akun');
        Auth::login($user, true);
        $r->session()->regenerate();

        return $this->saya($r);
    }

    public function keluar(Request $r): JsonResponse
    {
        Auth::logout();
        $r->session()->invalidate();
        $r->session()->regenerateToken();

        return response()->json(['token' => csrf_token(), 'akun' => null]);
    }

    /** Perangkat lain yang masih masuk dengan akun ini ikut dikeluarkan. */
    public function sandi(Request $r): JsonResponse
    {
        if (validator($r->all(), ['password' => 'required|string|min:8|max:72'])->fails()) {
            return response()->json(['kode' => 'password_tidak_sah'], 422);
        }
        $user = $r->user();
        if (Hash::check($r->input('password'), $user->password)) {
            return response()->json(['kode' => 'sama'], 422);
        }
        $user->forceFill(['password' => $r->input('password'), 'remember_token' => Str::random(60)])->save();
        Auth::login($user, true);
        $r->session()->regenerate();

        return $this->saya($r);
    }

    private function keadaan(?User $user): ?array
    {
        if (! $user) {
            return null;
        }
        $minta = $user->permintaan()->first();

        return ['id' => (string) $user->id, 'email' => $user->email, 'peran' => $user->peran, 'member' => $user->akunMember()->exists(),
            'menunggu' => $minta ? ($minta->ditolak ? 'ditolak' : $minta->jenis) : 'belum'];
    }
}
