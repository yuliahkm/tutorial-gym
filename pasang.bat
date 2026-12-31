@echo off
rem Pemasangan pertama kali, atau setelah ada migrasi baru. Aman dijalankan ulang.
cd /d "%~dp0"
rem Pakai PHP dari PATH, atau PHP terbaru di folder Laragon.
where php >nul 2>nul || for /d %%d in ("C:\laragon\bin\php\php-8*") do set "PATH=%%d;%PATH%"
where php >nul 2>nul || (echo PHP tidak ditemukan. Pasang Laragon dulu. & pause & exit /b 1)

if not exist vendor\autoload.php (
  where composer >nul 2>nul || set "PATH=C:\laragon\bin\composer;%PATH%"
  call composer install --no-interaction || (echo Composer gagal. Periksa internet, lalu coba lagi. & pause & exit /b 1)
)
if not exist .env copy .env.example .env >nul
findstr /r /c:"^APP_KEY=base64" .env >nul || php artisan key:generate --force

echo.
echo Menyiapkan database...
php -r "exit(@fsockopen(getenv('DB_HOST')?:'127.0.0.1', getenv('DB_PORT')?:3306, $a, $b, 3) ? 0 : 1);"
if errorlevel 1 (
  echo MySQL belum menyala. Buka Laragon, tekan Start All, lalu jalankan file ini lagi.
  pause
  exit /b 1
)
php artisan migrate --force
if errorlevel 1 (
  echo.
  echo Tabel gagal dibuat. Periksa bagian DB_ di file .env, lalu jalankan file ini lagi.
  pause
  exit /b 1
)

echo.
php artisan gym:admin --jika-belum-ada
echo.
echo Selesai. Untuk membuka aplikasi, jalankan buka.bat.
pause
