<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<title>Pendaftaran member gym</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="csrf-token" content="{{ csrf_token() }}">
<meta name="alamat" content="{{ url('/') }}">
<link rel="stylesheet" href="{{ versi('css/daftar.css') }}"></head><body>
<header><h1>Daftar member</h1><p>Isi data di bawah, sekitar 3 menit. Staf kami akan memeriksa dan menghubungi Anda lewat WhatsApp.</p></header>
<main>
<form id="f" novalidate>
 <h2>Data diri</h2>
 <label>Nama lengkap<input id="nama" maxlength="60" autocomplete="name"><span class="e"></span></label>
 <label>No WhatsApp<input id="wa" type="tel" maxlength="22" autocomplete="tel" placeholder="0812…"><span class="e"></span></label>
 <label class="s">Jenis kelamin<select id="jk"><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select><span class="e"></span></label>
 <label class="s">Tanggal lahir<input id="tl" type="date" min="1900-01-01" autocomplete="bday"><span class="e"></span></label>
 <label id="lwali" hidden>Nama orang tua atau wali<small>Diperlukan karena usia Anda di bawah 18 tahun.</small><input id="wali" maxlength="60" autocomplete="off"><span class="e"></span></label>
 <label class="s d">Tinggi (cm)<input id="ta" inputmode="decimal" maxlength="6" autocomplete="off"><span class="e"></span></label>
 <label class="s d">Berat (kg)<input id="ba" inputmode="decimal" maxlength="6" autocomplete="off"><span class="e"></span></label>
 <h2>Paket</h2>
 <label>Paket yang diminati<select id="pk"><option value="">Pilih paket</option><option value="1">Paket 1 (15 kali pertemuan per bulan)</option><option value="2">Paket 2 (10 kali pertemuan per bulan)</option><option value="3">Paket 3 (8 kali pertemuan per bulan)</option></select><span class="e"></span></label>
 <h2>Kesehatan</h2><p class="soft">Membantu coach menyesuaikan latihan supaya aman. Boleh dikosongkan.</p>
 <label>Riwayat kesehatan<textarea id="rk" rows="2" maxlength="500" placeholder="Misalnya asma, hipertensi, atau tidak ada"></textarea></label>
 <label>Riwayat cedera atau operasi<textarea id="rc" rows="2" maxlength="500" placeholder="Misalnya lutut kanan, 2024, atau tidak ada"></textarea></label>
 <div class="jebak" aria-hidden="true"><label>Situs web<input id="situs" tabindex="-1" autocomplete="off"></label></div>
 <div><label class="cek"><input type="checkbox" id="setuju"><span id="tset"></span></label><span class="e" id="eset"></span></div>
 <span class="e" id="err" role="alert"></span><button id="ok">Kirim pendaftaran</button>
</form>
<div id="beres" hidden><h2 tabindex="-1" id="bj">Pendaftaran terkirim</h2><p>Terima kasih, <b id="bn"></b>. Staf kami akan memeriksa data Anda dan menghubungi lewat WhatsApp. Pembayaran dan jadwal latihan diatur bersama staf.</p><button type="button" id="lagi">Daftarkan orang lain</button></div>
</main>
<script src="{{ versi('js/daftar.js') }}"></script></body></html>
