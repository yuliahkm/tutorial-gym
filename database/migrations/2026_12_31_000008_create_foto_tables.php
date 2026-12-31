<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Isi fotonya ada di storage/app/private/foto, tidak bisa dibuka lewat alamat umum.
        Schema::create('berkas_foto', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->unsignedInteger('ukuran');
            $table->foreignId('diunggah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('foto_member', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->date('tanggal');
            $table->enum('sisi', ['d', 's', 'b'])->comment('d: depan, s: samping, b: belakang');
            $table->foreignUuid('berkas_foto_id')->constrained('berkas_foto')->cascadeOnDelete();
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['member_id', 'tanggal', 'sisi']);
        });

        // Foto yang gagal dihapus, dicoba lagi saat staf membuka aplikasi.
        Schema::create('foto_sampah', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('foto_sampah');
        Schema::dropIfExists('foto_member');
        Schema::dropIfExists('berkas_foto');
    }
};
