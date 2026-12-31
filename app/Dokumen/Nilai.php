<?php

namespace App\Dokumen;

/** Pemeriksaan dan bentuk tiap jenis isian. */
class Nilai
{
    public static function bersih(mixed $v, string $jenis, array $batas = []): mixed
    {
        return match ($jenis) {
            'angka' => (is_int($v) || is_float($v)) && $v >= $batas[0] && $v <= $batas[1] ? round($v, 2) : null,
            'bulat' => (is_int($v) || is_float($v)) && floor($v) == $v && $v >= $batas[0] && $v <= $batas[1] ? (int) $v : null,
            'teks' => is_string($v) && $v !== '' ? mb_substr(mb_scrub($v), 0, $batas[0]) : null,
            'pilih' => is_scalar($v) && in_array((string) $v, $batas[0], true) ? (string) $v : null,
            'ganda' => is_string($v) ? (implode(',', array_intersect($batas[0], explode(',', $v))) ?: null) : null,
            'tanggal' => self::tanggal($v) ? $v : null,
            'ya' => (bool) $v,
            'setuju' => $v === 'y',
            'ms' => is_numeric($v) && $v > 0 && $v < 9e15 ? (int) $v : 0,
        };
    }

    public static function baca(mixed $v, string $jenis): mixed
    {
        return match ($jenis) {
            'angka' => $v === null ? null : (float) $v,
            'bulat' => $v === null ? null : (int) $v,
            'ya', 'ms' => (int) $v,
            'setuju' => $v ? 'y' : '',
            default => (string) $v,
        };
    }

    public static function tanggal(mixed $v): bool
    {
        return is_string($v) && preg_match('/^(\d{4})-(\d\d)-(\d\d)$/D', $v, $x) && $v >= '1900' && checkdate((int) $x[2], (int) $x[3], (int) $x[1]);
    }
}
