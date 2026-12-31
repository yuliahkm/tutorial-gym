<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    /** Peran sengaja tidak ada di sini, supaya tidak bisa diisi dari formulir. */
    protected $fillable = ['email', 'password'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return ['password' => 'hashed'];
    }

    public function staf(): bool
    {
        return in_array($this->peran, ['staf', 'admin'], true);
    }

    public function admin(): bool
    {
        return $this->peran === 'admin';
    }

    public function akunMember(): HasOne
    {
        return $this->hasOne(AkunMember::class);
    }

    public function permintaan(): HasOne
    {
        return $this->hasOne(PermintaanAkun::class);
    }

    public function jadikan(string $peran): void
    {
        $this->forceFill(['peran' => $peran])->save();
        $this->permintaan()->delete();
    }
}
