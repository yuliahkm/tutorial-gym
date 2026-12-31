<?php

namespace App\Models;

use App\Models\Concerns\DariDokumen;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Member extends Model
{
    use DariDokumen;

    protected $table = 'member';

    protected $guarded = [];

    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    public static function peta(): array
    {
        return [
            'n' => ['nama', 'teks', 60],
            'x' => ['keluar', 'ya'],
            'tl' => ['tanggal_lahir', 'tanggal'],
            'u' => ['usia', 'bulat', 1, 110],
            'ud' => ['usia_dicatat', 'tanggal'],
            'co' => ['coach', 'teks', 60],
            'ci' => ['coach_id', 'bulat', 1, PHP_INT_MAX],
            'jk' => ['jenis_kelamin', 'pilih', ['L', 'P']],
            'wa' => ['whatsapp', 'teks', 15],
            'em' => ['email', 'teks', 120],
            'ta' => ['tinggi_cm', 'angka', 100, 230],
            'ba' => ['berat_kg', 'angka', 25, 300],
            'rk' => ['riwayat_kesehatan', 'teks', 500],
            'rc' => ['riwayat_cedera', 'teks', 500],
            'st' => ['tanggal_setuju', 'tanggal'],
        ];
    }

    /** Member yang boleh dilihat dan diubah akun ini. */
    public static function pegangan(User $user): Builder
    {
        return self::query()->when(! $user->admin(), fn ($q) => $q->where('coach_id', $user->id));
    }

    public function pelatih(): BelongsTo
    {
        return $this->belongsTo(User::class, 'coach_id');
    }

    public static function idSah(mixed $id): bool
    {
        return is_string($id) && preg_match('/^s[a-z0-9]{1,30}$/D', $id);
    }

    public function paket(): HasMany
    {
        return $this->hasMany(PaketMember::class)->orderBy('mulai');
    }

    public function masaAktif(): HasMany
    {
        return $this->hasMany(MasaAktif::class)->orderBy('dari')->orderBy('id');
    }

    public function kehadiran(): HasMany
    {
        return $this->hasMany(Kehadiran::class);
    }

    public function latihan(): HasMany
    {
        return $this->hasMany(Latihan::class);
    }

    public function foto(): HasMany
    {
        return $this->hasMany(FotoMember::class);
    }

    public function akun(): HasOne
    {
        return $this->hasOne(AkunMember::class);
    }

    public function tautan(): HasOne
    {
        return $this->hasOne(TautanMember::class);
    }
}
