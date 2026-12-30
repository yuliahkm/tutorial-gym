# Memasang aplikasi gym secara online

Database, login, dan foto memakai Supabase. Halamannya ditayangkan di Vercel. Kerjakan berurutan.

## 1. Buat database (Supabase)

1. Daftar di https://supabase.com, lalu **New project**. Pilih region **Singapore** dan simpan kata sandi databasenya.
2. Buka **Authentication > Users > Add user > Create new user**. Isi email dan kata sandi Anda, centang **Auto Confirm User**.
3. Buka **SQL Editor**, tempel seluruh isi `supabase.sql`. Di bagian paling bawah, ganti `GANTI@EMAIL.ANDA` dengan email tadi, lalu **Run**. Hasilnya harus "Success".
4. Di **Authentication > Sign In / Providers**, nyalakan **Allow new users to sign up**, lalu buka **Email** dan matikan **Confirm email**. Tanpa ini, menu **Daftar** tidak jalan, karena email konfirmasi bawaan Supabase tidak dikirim ke orang di luar tim proyek Anda. Orang yang mendaftar belum bisa membuka data apa pun sampai disetujui.

## 2. Sambungkan aplikasi

Buka `config.js`, lalu isi dua nilai dari dashboard Supabase (**Project Settings > API Keys** dan **Data API**, atau tombol **Connect**):

- `url`: Project URL, bentuknya `https://xxxx.supabase.co`
- `key`: Publishable key (`sb_publishable_...`) atau anon key

Jangan memakai Secret key atau service_role key.

## 3. Pindahkan data yang sudah ada

Lakukan di komputer dan browser yang selama ini dipakai, sebelum membuka versi Vercel:

1. Buka `index.html` seperti biasa, lalu masuk dengan akun admin.
2. Tunggu di halaman Member sampai tertulis **Tersimpan di daftar bersama**. Member, kehadiran, asesmen, dan foto terkirim otomatis.
3. Periksa di Supabase, **Table Editor > dokumen**: data member sudah ada.

Lakukan di satu komputer saja. Kalau komputer lain juga punya daftar member sendiri, daftarnya ikut terkirim dan nama yang sama bisa muncul dua kali.

## 4. Tayangkan (Vercel)

Di Command Prompt:

    cd C:\Users\HP\tutorial-gym
    npx vercel login
    npx vercel --prod

Untuk pertanyaan framework pilih **Other**, build command dikosongkan. Setiap ada perubahan file, jalankan lagi `npx vercel --prod`.

Setelah database tersambung, pengunjung umum hanya melihat **Gerakan** dan **Tips**. **Program**, **Progress**, dan **Member** baru muncul setelah staf login lewat menu **Masuk**. Selama `config.js` kosong, semua menu terbuka untuk siapa saja dan datanya hanya tersimpan di browser masing-masing.

## 5. Buka pendaftaran mandiri

Alamat untuk calon member: `https://nama-proyek.vercel.app/daftar`. Tidak perlu akun.

Tautan dan QR-nya ada di aplikasi, halaman **Member > Kehadiran**, bagian **Pendaftaran mandiri**. Pendaftar menunggu di bagian yang sama sampai staf mengetuk **Periksa**, lalu **Terima** atau **Tolak**.

## 6. Beri member akses lihat

1. Buka aplikasi dari alamat Vercel, lalu **Member > Kehadiran > Edit** pada nama member.
2. Ketuk **Akses member (login dan tautan)**, lalu pilih salah satu:
   - **Login email**: minta member mendaftar dulu lewat menu **Daftar** dengan jenis anggota **Member**, isi emailnya di sini, lalu **Hubungkan**. Setelah itu member masuk lewat menu **Masuk**.
   - **Tautan pribadi**: **Salin tautan** atau **Kirim lewat WhatsApp**. Tidak perlu akun.

Cara lain untuk login email: ketuk **Permintaan akun** di baris paling atas, pilih data membernya, lalu **Setujui**. Karena email tidak dikonfirmasi otomatis, pastikan dulu ke orangnya bahwa email itu memang miliknya.

Member melihat Progress serta Nutrisi & Program miliknya sendiri dan tidak bisa mengubah apa pun. Kalau tautan bocor, pakai **Ganti tautan** atau **Cabut tautan**. Untuk login, pakai **Putuskan login**. Keduanya otomatis tidak berlaku saat member dikeluarkan.

## 7. Tambah staf

1. Minta calon staf membuka menu **Daftar**, lalu mengisi email, password, dan jenis anggota **Staff**.
2. Masuk dengan akun admin, ketuk **Permintaan akun** di baris paling atas, lalu **Setujui**. Permintaan Staff hanya terlihat oleh admin.
3. Calon staf mengetuk **Periksa lagi** atau masuk lagi.

Permintaan dari orang yang tidak dikenal: pilih **Tolak**.

Staf yang berhenti: **Kelola staf > Cabut akses**, lalu hapus akunnya di Supabase.
