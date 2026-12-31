<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('program_member', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->date('mulai');
            $table->string('program', 20)->nullable()->comment('Kosong: berhenti memakai program sejak tanggal ini');
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['member_id', 'mulai']);
        });

        // Susunan sesi yang diubah staf, berlaku sejak tanggal mulai.
        Schema::create('susunan_sesi', function (Blueprint $table) {
            $table->id();
            $table->string('program', 20);
            $table->date('mulai');
            $table->json('susunan')->comment('{"s":{"A":["gerakan"]},"n":{"A":"nama sesi"}}');
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['program', 'mulai']);
        });

        Schema::create('latihan', function (Blueprint $table) {
            $table->id();
            $table->string('member_id', 31);
            $table->foreign('member_id')->references('id')->on('member')->cascadeOnDelete();
            $table->date('tanggal');
            $table->unsignedSmallInteger('urutan');
            $table->string('program', 20);
            $table->char('sesi', 1);
            $table->foreignId('diubah_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['member_id', 'tanggal', 'urutan']);
            $table->index('tanggal');
        });

        Schema::create('latihan_gerakan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('latihan_id')->constrained('latihan')->cascadeOnDelete();
            $table->unsignedSmallInteger('urutan');
            $table->string('gerakan', 40)->index();
            $table->unique(['latihan_id', 'urutan']);
        });

        Schema::create('latihan_set', function (Blueprint $table) {
            $table->id();
            $table->foreignId('latihan_gerakan_id')->constrained('latihan_gerakan')->cascadeOnDelete();
            $table->unsignedSmallInteger('urutan');
            $table->decimal('beban_kg', 6, 2)->default(0);
            $table->unsignedSmallInteger('repetisi')->nullable()->comment('Detik untuk gerakan tahan');
            $table->decimal('rpe', 3, 1)->nullable();
            $table->unique(['latihan_gerakan_id', 'urutan']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('latihan_set');
        Schema::dropIfExists('latihan_gerakan');
        Schema::dropIfExists('latihan');
        Schema::dropIfExists('susunan_sesi');
        Schema::dropIfExists('program_member');
    }
};
