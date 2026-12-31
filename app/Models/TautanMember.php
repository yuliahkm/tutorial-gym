<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TautanMember extends Model
{
    protected $table = 'tautan_member';

    protected $guarded = [];

    protected $primaryKey = 'member_id';

    public $incrementing = false;

    protected $keyType = 'string';
}
