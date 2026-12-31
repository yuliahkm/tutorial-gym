<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Catatan beban pribadi pemilik akun di halaman Gerakan.
        Schema::create('catatan_set', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('kode', 40)->comment('Dibuat aplikasi');
            $table->date('tanggal');
            $table->string('gerakan', 40);
            $table->decimal('beban_kg', 8, 2)->default(0);
            $table->decimal('repetisi', 8, 2)->default(0);
            $table->unsignedBigInteger('dicatat_ms')->default(0);
            $table->timestamps();
            $table->unique(['user_id', 'kode']);
            $table->index(['user_id', 'tanggal']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('catatan_set');
    }
};
