<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProfilStaf extends Model
{
    protected $table = 'profil_staf';

    protected $primaryKey = 'user_id';

    public $incrementing = false;

    protected $guarded = [];

    protected $casts = ['spesialisasi' => 'array'];

    public function letakFoto(): ?string
    {
        return $this->foto ? 'profil/'.$this->foto.'.jpg' : null;
    }
}
