<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ukuran_tubuh', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->date('tanggal');
            $table->enum('jenis_kelamin', ['L', 'P'])->nullable();
            $table->decimal('tinggi_cm', 5, 2)->nullable();
            $table->decimal('berat_kg', 5, 2)->nullable();
            foreach (['pinggang', 'perut', 'dada', 'paha', 'panggul', 'lengan'] as $bagian) {
                $table->decimal($bagian.'_cm', 5, 2)->nullable();
            }
            $table->unsignedBigInteger('disimpan_ms')->default(0);
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['member_id', 'tanggal']);
        });

        Schema::create('target_ukuran', function (Blueprint $table) {
            $table->string('member_id', 31)->primary();
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->decimal('lemak_tubuh_persen', 4, 2)->nullable();
            $table->decimal('berat_kg', 5, 2)->nullable();
            foreach (['pinggang', 'perut', 'dada', 'paha', 'panggul', 'lengan'] as $bagian) {
                $table->decimal($bagian.'_cm', 5, 2)->nullable();
            }
            $table->date('tanggal_target')->nullable();
            $table->unsignedBigInteger('disimpan_ms')->default(0);
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('target_ukuran');
        Schema::dropIfExists('ukuran_tubuh');
    }
};
