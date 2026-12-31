<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Nomor perubahan terakhir tiap kumpulan data, supaya layar staf lain ikut diperbarui.
        Schema::create('perubahan_data', function (Blueprint $table) {
            $table->string('koleksi', 100)->primary();
            $table->unsignedBigInteger('nomor')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('perubahan_data');
    }
};
