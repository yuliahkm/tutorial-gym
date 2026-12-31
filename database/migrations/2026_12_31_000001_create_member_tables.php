<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('member', function (Blueprint $table) {
            $table->string('id', 31)->primary()->comment('Dibuat aplikasi, contoh: smb3k2x1');
            $table->string('nama', 60)->index();
            $table->boolean('keluar')->default(false)->index();
            $table->date('tanggal_lahir')->nullable();
            $table->unsignedTinyInteger('usia')->nullable()->comment('Dipakai bila tanggal lahir tidak diketahui');
            $table->date('usia_dicatat')->nullable();
            $table->enum('jenis_kelamin', ['L', 'P'])->nullable();
            $table->string('coach', 60)->nullable();
            $table->string('whatsapp', 15)->nullable();
            $table->string('email', 120)->nullable();
            $table->decimal('tinggi_cm', 5, 2)->nullable();
            $table->decimal('berat_kg', 5, 2)->nullable();
            $table->string('riwayat_kesehatan', 500)->nullable();
            $table->string('riwayat_cedera', 500)->nullable();
            $table->date('tanggal_setuju')->nullable()->comment('Persetujuan penyimpanan data');
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('paket_member', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->string('mulai', 10)->comment('YYYY-MM atau YYYY-MM-DD');
            $table->unsignedTinyInteger('paket')->comment('1: 15 kali, 2: 10 kali, 3: 8 kali per bulan');
            $table->unique(['member_id', 'mulai']);
        });

        Schema::create('masa_aktif', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->date('dari');
            $table->date('sampai');
            $table->date('dicatat')->nullable();
            $table->index(['member_id', 'dari']);
            $table->index('sampai');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('masa_aktif');
        Schema::dropIfExists('paket_member');
        Schema::dropIfExists('member');
    }
};
