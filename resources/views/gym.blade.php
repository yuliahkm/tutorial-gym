<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<title>Tutorial gerakan gym</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">
<meta name="alamat" content="{{ url('/') }}">
<link rel="stylesheet" href="{{ versi('css/akun.css') }}">
<script src="{{ versi('js/koneksi.js') }}"></script>
<link rel="stylesheet" href="{{ versi('css/gym.css') }}">
<link rel="stylesheet" href="{{ versi('css/beranda.css') }}">
</head><body>
@include('bagian.navigasi')
<main>
@include('halaman.beranda')
@include('halaman.gerakan')
@include('halaman.peragaan')
@include('halaman.program')
@include('halaman.progress')
@include('halaman.kehadiran-saya')
@include('halaman.member')
@include('halaman.nutrisi')
@include('halaman.tips')
</main>
@include('bagian.dialog')
<script src="{{ versi('js/gym.js') }}"></script>
</body></html>
