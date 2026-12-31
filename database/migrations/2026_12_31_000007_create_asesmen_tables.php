<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asesmen_dewasa', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->date('tanggal');
            $table->string('trainer', 60)->nullable();
            $table->string('tujuan', 120)->nullable()->comment('Pilihan ganda, dipisah koma');
            $table->enum('ada_penyakit', ['t', 'y'])->nullable();
            $table->string('penyakit', 200)->nullable();
            $table->enum('ada_cedera', ['t', 'y'])->nullable();
            $table->string('cedera', 200)->nullable();
            $table->enum('ada_nyeri', ['t', 'y'])->nullable();
            $table->string('lokasi_nyeri', 200)->nullable();
            $table->string('gerakan_sulit', 200)->nullable();
            $table->enum('squat', ['baik', 'koreksi'])->nullable();
            $table->string('squat_catatan', 120)->nullable();
            $table->unsignedSmallInteger('pushup_repetisi')->nullable();
            $table->enum('pushup_jenis', ['knee', 'standard'])->nullable();
            $table->unsignedSmallInteger('plank_detik')->nullable();
            $table->string('plank_catatan', 120)->nullable();
            $table->unsignedSmallInteger('balance_kanan_detik')->nullable();
            $table->unsignedSmallInteger('balance_kiri_detik')->nullable();
            $table->string('balance_catatan', 120)->nullable();
            $table->enum('cardio', ['baik', 'sedang', 'lelah'])->nullable();
            $table->string('cardio_catatan', 120)->nullable();
            $table->string('observasi', 120)->nullable()->comment('Pilihan ganda, dipisah koma');
            $table->string('observasi_catatan', 500)->nullable();
            $table->enum('level', ['beginner', 'intermediate', 'advanced'])->nullable();
            $table->enum('split', ['full', 'ul', 'ppl', 'lain'])->nullable();
            $table->string('split_lain', 60)->nullable();
            $table->string('fokus', 120)->nullable()->comment('Pilihan ganda, dipisah koma');
            $table->unsignedTinyInteger('frekuensi_per_minggu')->nullable();
            $table->unsignedSmallInteger('durasi_menit')->nullable();
            $table->string('prioritas_1', 120)->nullable();
            $table->string('prioritas_2', 120)->nullable();
            $table->string('prioritas_3', 120)->nullable();
            $table->enum('kesimpulan', ['baik', 'adaptasi', 'khusus'])->nullable();
            $table->date('asesmen_ulang')->nullable();
            $table->unsignedBigInteger('disimpan_ms')->default(0);
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['member_id', 'tanggal']);
        });

        // Nomor pada nama kolom mengikuti nomor pertanyaan di Formulir Assessment APKI.
        Schema::create('asesmen_apki', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->date('tanggal');
            $table->string('asesor', 60)->nullable();
            $table->decimal('tinggi_cm', 5, 2)->nullable();
            $table->decimal('berat_kg', 5, 2)->nullable();
            $table->decimal('lemak_tubuh_persen', 4, 2)->nullable();
            $table->decimal('detak_jantung_istirahat', 5, 2)->nullable();
            $table->boolean('setuju')->default(false)->comment('Pernyataan persetujuan');
            foreach (range(1, 7) as $n) {
                $table->enum("risiko_$n", ['y', 't'])->nullable();
                $table->string("risiko_{$n}_keterangan", 200)->nullable();
            }
            foreach (range(1, 10) as $n) {
                $n === 5
                    ? $table->enum('gaya_hidup_5', ['rendah', 'sedang', 'tinggi'])->nullable()->comment('Tingkat stres')
                    : $table->string("gaya_hidup_$n", 300)->nullable();
            }
            foreach (range(1, 5) as $n) {
                $table->string("kesehatan_$n", 300)->nullable();
            }
            foreach (range(1, 7) as $n) {
                $table->string("pola_makan_$n", 300)->nullable();
            }
            foreach (range(1, 9) as $n) {
                $table->string("sendi_$n", 5)->nullable()->comment('r: ROM terbatas, n: tidak nyaman, c: cedera; dipisah koma');
            }
            foreach (range(1, 6) as $n) {
                $table->string("pola_gerak_{$n}_pilihan", 60)->nullable();
                $table->string("pola_gerak_{$n}_penilaian", 150)->nullable();
            }
            $table->string('catatan', 500)->nullable();
            $table->unsignedBigInteger('disimpan_ms')->default(0);
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['member_id', 'tanggal']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asesmen_apki');
        Schema::dropIfExists('asesmen_dewasa');
    }
};
