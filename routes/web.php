<?php

use App\Http\Controllers\AkunController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DokumenController;
use App\Http\Controllers\FotoController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\PendaftaranController;
use App\Http\Controllers\ProfilController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'gym')->name('gym');
Route::view('/daftar', 'daftar')->name('daftar');

Route::prefix('api')->group(function () {
    // Terbuka untuk umum
    Route::get('saya', [AuthController::class, 'saya']);
    Route::post('masuk', [AuthController::class, 'masuk'])->middleware('throttle:30,1');
    Route::post('daftar', [AuthController::class, 'daftar'])->middleware('throttle:akun-baru');
    Route::post('pendaftaran', [PendaftaranController::class, 'kirim'])->middleware('throttle:20,1');
    Route::post('lihat', [MemberController::class, 'tautan'])->middleware('throttle:60,1');

    // Akun yang sudah masuk, termasuk member
    Route::middleware('auth')->group(function () {
        Route::post('keluar', [AuthController::class, 'keluar']);
        Route::post('sandi', [AuthController::class, 'sandi'])->middleware('throttle:10,1');
        Route::get('lihat', [MemberController::class, 'saya']);
        Route::post('lihat/simpan', [MemberController::class, 'simpan'])->middleware('throttle:120,1');
    });

    // Semua staf
    Route::middleware(['auth', 'can:staf'])->group(function () {
        Route::get('dokumen', [DokumenController::class, 'index']);
        Route::get('dokumen/satu', [DokumenController::class, 'show']);
        Route::post('dokumen', [DokumenController::class, 'simpan']);
        Route::delete('dokumen', [DokumenController::class, 'hapus']);
        Route::get('perubahan', [DokumenController::class, 'perubahan']);

        Route::post('foto', [FotoController::class, 'unggah']);
        Route::get('foto/{foto}', [FotoController::class, 'lihat']);
        Route::delete('foto/{foto}', [FotoController::class, 'hapus']);

        Route::get('profil', [ProfilController::class, 'lihat']);
        Route::put('profil', [ProfilController::class, 'simpan']);
        Route::get('profil/foto', [ProfilController::class, 'foto']);
        Route::post('profil/foto', [ProfilController::class, 'unggahFoto']);
        Route::delete('profil/foto', [ProfilController::class, 'hapusFoto']);

        Route::get('pendaftaran', [PendaftaranController::class, 'index']);
        Route::post('pendaftaran/{id}/klaim', [PendaftaranController::class, 'klaim']);
        Route::delete('pendaftaran/{id}', [PendaftaranController::class, 'hapus']);

        Route::get('permintaan', [AkunController::class, 'permintaan']);
        Route::post('permintaan/{user}/tolak', [AkunController::class, 'tolak']);

        Route::get('coach', [AkunController::class, 'coach']);
        Route::get('member/terhubung', [AkunController::class, 'terhubung']);
        Route::get('member/{member}/akun', [AkunController::class, 'akunMember']);
        Route::put('member/{member}/akun', [AkunController::class, 'hubungkan']);
        Route::delete('member/{member}/akun', [AkunController::class, 'putuskan']);
        Route::post('member/{member}/tautan', [AkunController::class, 'tautan']);
        Route::delete('member/{member}/tautan', [AkunController::class, 'cabutTautan']);
    });

    // Admin
    Route::middleware(['auth', 'can:admin'])->group(function () {
        Route::get('staf', [AkunController::class, 'staf']);
        Route::post('staf', [AkunController::class, 'tambahStaf']);
        Route::delete('staf/{user}', [AkunController::class, 'hapusStaf']);
    });
});
