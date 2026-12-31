<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Calon member yang mengisi halaman /daftar, menunggu diperiksa staf.
        Schema::create('pendaftaran', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('nama', 60);
            $table->string('whatsapp', 15);
            $table->enum('jenis_kelamin', ['L', 'P']);
            $table->date('tanggal_lahir');
            $table->string('wali', 60)->nullable()->comment('Wajib bila usia di bawah 18 tahun');
            $table->decimal('tinggi_cm', 5, 2)->nullable();
            $table->decimal('berat_kg', 5, 2)->nullable();
            $table->unsignedTinyInteger('paket');
            $table->string('riwayat_kesehatan', 500)->nullable();
            $table->string('riwayat_cedera', 500)->nullable();
            $table->timestamp('diproses_pada')->nullable();
            $table->foreignId('diproses_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['whatsapp', 'nama']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pendaftaran');
    }
};
