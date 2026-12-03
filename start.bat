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

call npm start
echo.
echo Server berhenti.
pause
