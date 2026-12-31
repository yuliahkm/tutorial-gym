<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('permintaan_akun', function (Blueprint $table) {
            $table->foreignId('user_id')->primary()->constrained('users')->cascadeOnDelete();
            $table->enum('jenis', ['staf', 'member']);
            $table->boolean('ditolak')->default(false);
            $table->timestamps();
        });

        // Satu akun untuk satu member.
        Schema::create('akun_member', function (Blueprint $table) {
            $table->foreignId('user_id')->primary()->constrained('users')->cascadeOnDelete();
            $table->string('member_id', 31)->unique();
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->timestamps();
        });

        // Tautan pribadi: pemegang kode hanya bisa melihat data member itu.
        Schema::create('tautan_member', function (Blueprint $table) {
            $table->string('member_id', 31)->primary();
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->char('kode', 32)->unique();
            $table->foreignId('dibuat_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tautan_member');
        Schema::dropIfExists('akun_member');
        Schema::dropIfExists('permintaan_akun');
    }
};
