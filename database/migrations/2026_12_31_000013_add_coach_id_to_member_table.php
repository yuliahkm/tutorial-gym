<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Akun staf yang memegang member. Staf hanya melihat member yang coach_id-nya akun mereka sendiri.
        Schema::table('member', function (Blueprint $table) {
            $table->foreignId('coach_id')->nullable()->after('coach')->constrained('users')->nullOnDelete();
        });
        // Nama coach yang dulu diketik dihubungkan bila sama dengan nama di profil staf.
        DB::statement("UPDATE member m JOIN profil_staf p ON p.nama = m.coach JOIN users u ON u.id = p.user_id AND u.peran = 'staf' SET m.coach_id = u.id");
    }

    public function down(): void
    {
        Schema::table('member', fn (Blueprint $table) => $table->dropConstrainedForeignId('coach_id'));
    }
};
