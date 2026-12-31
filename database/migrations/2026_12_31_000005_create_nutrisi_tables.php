<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rencana_nutrisi', function (Blueprint $table) {
            $table->string('member_id', 31)->primary();
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->enum('jenis_kelamin', ['L', 'P'])->nullable();
            $table->decimal('umur', 5, 2)->nullable();
            $table->decimal('berat_kg', 5, 2)->nullable();
            $table->decimal('tinggi_cm', 5, 2)->nullable();
            $table->enum('aktivitas', ['1', '2', '3', '4'])->nullable();
            $table->enum('tujuan', ['turun', 'jaga', 'naik'])->nullable();
            $table->boolean('kondisi_khusus')->default(false);
            $table->boolean('target_manual')->default(false);
            $table->decimal('kalori', 7, 2)->nullable();
            $table->decimal('protein', 6, 2)->nullable();
            $table->decimal('lemak', 6, 2)->nullable();
            $table->decimal('karbohidrat', 6, 2)->nullable();
            $table->string('alergi', 500)->nullable();
            $table->string('menu_pagi', 500)->nullable();
            $table->string('menu_siang', 500)->nullable();
            $table->string('menu_malam', 500)->nullable();
            $table->string('menu_camilan', 500)->nullable();
            $table->unsignedBigInteger('disimpan_ms')->default(0);
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('asupan', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->date('tanggal');
            foreach (['', 'target_'] as $awalan) {
                $table->decimal($awalan.'kalori', 7, 2)->nullable();
                $table->decimal($awalan.'protein', 6, 2)->nullable();
                $table->decimal($awalan.'lemak', 6, 2)->nullable();
                $table->decimal($awalan.'karbohidrat', 6, 2)->nullable();
            }
            $table->decimal('berat_kg', 5, 2)->nullable();
            $table->unsignedBigInteger('disimpan_ms')->default(0);
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['member_id', 'tanggal']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asupan');
        Schema::dropIfExists('rencana_nutrisi');
    }
};
