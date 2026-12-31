@echo off
rem Menjalankan aplikasi di komputer ini. Biarkan jendela ini terbuka selama aplikasi dipakai.
cd /d "%~dp0"
rem Pakai PHP dari PATH, atau PHP terbaru di folder Laragon.
where php >nul 2>nul || for /d %%d in ("C:\laragon\bin\php\php-8*") do set "PATH=%%d;%PATH%"
where php >nul 2>nul || (echo PHP tidak ditemukan. Pasang Laragon dulu. & pause & exit /b 1)
start "" http://127.0.0.1:8000
php artisan serve --port=8000
