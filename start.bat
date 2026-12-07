@echo off
chcp 65001 >nul
title Briktru Play! Data Analytics Server
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js belum terpasang di laptop ini.
  echo     Pasang Node.js 22 LTS atau lebih baru, lalu klik dua kali start.bat lagi.
  pause
  exit /b 1
)

node scripts\perlu-ci.mjs
if errorlevel 1 (
  echo Memasang dependensi. Butuh internet, hanya setelah pembaruan aplikasi.
  call npm ci
  if errorlevel 1 (
    echo [!] Pemasangan dependensi gagal. Cek koneksi internet lalu coba lagi.
    pause
    exit /b 1
  )
)

node scripts\perlu-build.mjs
if errorlevel 1 (
  echo Menyiapkan tampilan. Tanpa internet, sekitar setengah menit.
  call npm run build
  if errorlevel 1 (
    echo [!] Gagal menyiapkan tampilan. Hubungi tim teknis.
    pause
    exit /b 1
  )
)

rem Pengaturan khusus laptop ini (tidak ikut git): lihat pengaturan.contoh.bat
if exist pengaturan.bat call pengaturan.bat

call npm start
echo.
echo Server berhenti.
pause
