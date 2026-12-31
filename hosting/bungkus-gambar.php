<?php

// Membungkus foto menjadi SVG. Pemakaian: php hosting/bungkus-gambar.php public/img/nama.jpg [...]
// InfinityFree mengolah ulang JPG dan PNG saat pengiriman FTP belum selesai, sehingga bagian bawah foto
// hilang menjadi abu-abu. SVG berisi teks, jadi tidak ikut diolah.
foreach (array_slice($argv, 1) as $berkas) {
    $ukuran = getimagesize($berkas) ?: exit("Bukan gambar: $berkas\n");
    [0 => $l, 1 => $t, 'mime' => $mime] = $ukuran;
    $isi = base64_encode(file_get_contents($berkas));
    $tujuan = preg_replace('/\.\w+$/', '.svg', $berkas);
    file_put_contents($tujuan, "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"$l\" height=\"$t\" viewBox=\"0 0 $l $t\"><image width=\"$l\" height=\"$t\" href=\"data:$mime;base64,$isi\"/></svg>\n");
    echo $tujuan, PHP_EOL;
}
