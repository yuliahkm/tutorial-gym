<?php

namespace App\Models;

use App\Models\Concerns\DariDokumen;
use Illuminate\Database\Eloquent\Model;

class RencanaNutrisi extends Model
{
    use DariDokumen;

    protected $table = 'rencana_nutrisi';

    protected $guarded = [];

    protected $primaryKey = 'member_id';

    public $incrementing = false;

    protected $keyType = 'string';

    public static function peta(): array
    {
        return [
            'jk' => ['jenis_kelamin', 'pilih', ['L', 'P']],
            'u' => ['umur', 'angka', 5, 100],
            'b' => ['berat_kg', 'angka', 25, 300],
            't' => ['tinggi_cm', 'angka', 100, 230],
            'a' => ['aktivitas', 'pilih', ['1', '2', '3', '4']],
            'g' => ['tujuan', 'pilih', ['turun', 'jaga', 'naik']],
            'x' => ['kondisi_khusus', 'ya'],
            'man' => ['target_manual', 'ya'],
            'k' => ['kalori', 'angka', 800, 8000],
            'p' => ['protein', 'angka', 0, 600],
            'l' => ['lemak', 'angka', 0, 400],
            'c' => ['karbohidrat', 'angka', 0, 1200],
            'al' => ['alergi', 'teks', 500],
            'm0' => ['menu_pagi', 'teks', 500],
            'm1' => ['menu_siang', 'teks', 500],
            'm2' => ['menu_malam', 'teks', 500],
            'm3' => ['menu_camilan', 'teks', 500],
            'w' => ['disimpan_ms', 'ms'],
        ];
    }
}
