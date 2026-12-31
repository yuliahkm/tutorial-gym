<?php

if (! function_exists('versi')) {
    /** Alamat berkas di public, dengan penanda waktu supaya browser langsung memakai versi terbaru. */
    function versi(string $berkas): string
    {
        return asset($berkas).'?v='.@filemtime(public_path($berkas));
    }
}
