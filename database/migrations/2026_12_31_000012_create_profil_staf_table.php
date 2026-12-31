<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Profil admin dan staf, diisi sendiri oleh pemilik akun.
        Schema::create('profil_staf', function (Blueprint $table) {
            $table->foreignId('user_id')->primary()->constrained('users')->cascadeOnDelete();
            $table->string('nama', 60);
            $table->enum('jenis_kelamin', ['L', 'P'])->nullable();
            $table->date('tanggal_lahir')->nullable();
            $table->string('whatsapp', 15)->nullable();
            $table->string('pengalaman', 1000)->nullable();
            $table->string('sertifikasi', 1000)->nullable();
            $table->string('spesialisasi', 1000)->nullable()->comment('Daftar JSON');
            $table->uuid('foto')->nullable()->comment('Nama berkas di storage/app/private/profil');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('profil_staf');
    }
};
