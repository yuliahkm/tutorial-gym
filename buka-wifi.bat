@echo off
rem Menjalankan aplikasi supaya bisa dibuka dari HP di Wi-Fi yang sama. Biarkan jendela ini terbuka selama aplikasi dipakai.
rem Port lain bisa dipakai dengan: buka-wifi.bat 8080
setlocal
cd /d "%~dp0"
set "PORT=8000"
if not "%~1"=="" set "PORT=%~1"
rem Pakai PHP dari PATH, atau PHP terbaru di folder Laragon.
where php >nul 2>nul || for /d %%d in ("C:\laragon\bin\php\php-8*") do set "PATH=%%d;%PATH%"
where php >nul 2>nul || (echo PHP tidak ditemukan. Pasang Laragon dulu. & pause & exit /b 1)

php -r "exit(@fsockopen('127.0.0.1', 3306, $a, $b, 3) ? 0 : 1);"
if errorlevel 1 (
  echo MySQL belum menyala. Buka Laragon, tekan Start All, lalu jalankan file ini lagi.
  pause
  exit /b 1
)

echo Mencari alamat Wi-Fi...
set "IP="
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "$w = Get-NetAdapter -Physical | Where-Object { $_.Status -eq 'Up' -and $_.PhysicalMediaType -like '*802.11*' }; if ($w) { $w | Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '169.254.*' } | Select-Object -First 1 -ExpandProperty IPAddress }"`) do set "IP=%%i"
if not defined IP (
  echo Wi-Fi belum tersambung. Sambungkan komputer ini ke Wi-Fi, lalu jalankan file ini lagi.
  pause
  exit /b 1
)
set "ALAMAT=http://%IP%:%PORT%"

echo.
echo   Aplikasi        : %ALAMAT%
echo   Formulir member : %ALAMAT%/daftar
echo.
echo HP harus memakai Wi-Fi yang sama. Buat QR dari alamat di atas, bukan dari 127.0.0.1.
echo Alamat ini bisa berubah bila Wi-Fi tersambung ulang.
echo.

php -r "exit(@fsockopen('%IP%', %PORT%, $a, $b, 2) ? 0 : 1);"
if not errorlevel 1 (
  echo Server di alamat ini sudah menyala, jadi tidak dinyalakan lagi.
  start "" %ALAMAT%
  pause
  exit /b 0
)

echo Tutup jendela ini untuk mematikan server.
echo Bila Windows Firewall bertanya tentang PHP, pilih Allow.
echo.
rem Detail error disembunyikan, karena alamat ini bisa dibuka siapa pun di Wi-Fi yang sama.
set "APP_DEBUG=false"
start "" /b cmd /c "ping -n 3 127.0.0.1 >nul & start %ALAMAT%"
php artisan serve --host=%IP% --port=%PORT% --no-reload
echo.
echo Server berhenti.
pause
