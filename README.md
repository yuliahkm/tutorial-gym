# Tutorial Gym (Laravel + MySQL)

Aplikasi tutorial gerakan gym dan pengelolaan member: kehadiran, paket, program latihan, nutrisi, ukuran tubuh, foto, dan asesmen.

## Menjalankan di komputer ini

1. Buka Laragon, tekan **Start All** supaya MySQL menyala.
2. Klik dua kali `pasang.bat`. Database `tutorial_gym` dan semua tabelnya dibuat otomatis, lalu Anda diminta mengisi email dan kata sandi admin.
3. Klik dua kali `buka.bat`. Aplikasi terbuka di http://127.0.0.1:8000.

Alamat http://tutorial-gym.test juga bisa dipakai setelah Laragon dimuat ulang.

## Akun

| Siapa | Caranya |
|---|---|
| Admin | `php artisan gym:admin`. Perintah yang sama mengganti kata sandi admin yang lupa. |
| Staff | Mendaftar lewat menu Daftar, lalu admin menyetujui di **Permintaan akun**. |
| Coach | Setiap akun staff. Admin memilih coach di Edit data member; staff hanya melihat member yang coach-nya dia. |
| Member | Mendaftar lewat menu Daftar, lalu staf menghubungkannya ke data member. Hanya bisa melihat datanya sendiri. |
| Calon member | Mengisi `/daftar`, lalu staf memeriksa di halaman Member. |

Pengunjung tanpa login hanya melihat Gerakan dan Tips.

## Memindahkan data dari versi lama

**Versi yang memakai Supabase:** di halaman Member pakai tombol Cadangan data, tempel hasilnya ke file `cadangan.json`.

**Versi tanpa login (data di browser):** buka situs lama di browser yang dipakai mencatat, tekan F12, pilih Console, ketik `copy(localStorage.gym1hadir)`, lalu tempel ke file `cadangan.json`.

Lalu jalankan:

    php artisan gym:impor cadangan.json

Foto perkembangan tidak ada di dalam cadangan dan perlu diunggah ulang.

## Tabel database

Migrasinya ada di `database/migrations`. Semua data member terhapus otomatis bila membernya dihapus permanen.

| Tabel | Isi |
|---|---|
| `users`, `permintaan_akun`, `akun_member`, `tautan_member` | Akun, peran, persetujuan, dan akses member |
| `member`, `paket_member`, `masa_aktif` | Data diri, paket, dan periode aktif |
| `kehadiran` | Kedatangan per tanggal |
| `program_member`, `susunan_sesi` | Program yang dipilih dan isi sesinya |
| `latihan`, `latihan_gerakan`, `latihan_set` | Sesi yang dikerjakan, sampai beban, repetisi, dan RPE tiap set |
| `rencana_nutrisi`, `asupan` | Target dan menu, serta catatan harian |
| `ukuran_tubuh`, `target_ukuran` | Lingkar tubuh, berat, dan targetnya |
| `asesmen_dewasa`, `asesmen_apki` | Kedua formulir asesmen |
| `berkas_foto`, `foto_member`, `foto_sampah` | Foto perkembangan |
| `catatan_set` | Catatan beban pribadi tiap akun |
| `pendaftaran` | Calon member yang menunggu diperiksa |
| `perubahan_data`, `sessions`, `cache`, `cache_locks`, `migrations` | Keperluan aplikasi |

## Susunan kode

- `resources/views`: halaman (Blade). `public/css`, `public/js`, `public/img`: tampilan.
- `public/js/gym.js`: isi aplikasi. `public/js/koneksi.js`: login dan hubungan ke server.
- `routes/web.php`: semua alamat beserta siapa yang boleh memakainya.
- `app/Dokumen`: menerjemahkan data antara tampilan dan tabel.

## Uji

Dengan MySQL menyala, buat database `tutorial_gym_uji`, lalu `php artisan test`. Uji tidak menyentuh database utama.

## Memasang di hosting

Perlu hosting dengan PHP 8.3 atau lebih baru dan MySQL. Vercel tidak menyediakan MySQL dan tidak menyimpan berkas foto, jadi tidak cocok untuk versi ini.

1. Unggah proyek, arahkan domain ke folder `public`.
2. Salin `.env.example` menjadi `.env`. Isi `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` dengan alamat https, `SESSION_SECURE_COOKIE=true`, dan data database dari hosting.
3. Jalankan `composer install --no-dev --optimize-autoloader`, `php artisan key:generate`, `php artisan migrate --force`, `php artisan gym:admin`, dan `php artisan optimize`.

Cadangkan database **dan** folder `storage/app/private/foto` secara berkala.
