@echo off
chcp 65001 >nul
title Briktru Play! Data Analytics - Pengaturan Firewall

net session >nul 2>&1
if errorlevel 1 (
  echo [!] Skrip ini harus dijalankan sebagai Administrator.
  echo     Klik kanan setup-firewall.bat, lalu pilih "Run as administrator".
  pause
  exit /b 1
)

set "PORT=3001"
if not "%~1"=="" set "PORT=%~1"

echo Membuka port TCP %PORT% untuk koneksi masuk (semua profil jaringan, termasuk Public)...
netsh advfirewall firewall delete rule name="Briktru Play Data Analytics %PORT%" >nul 2>&1
netsh advfirewall firewall add rule name="Briktru Play Data Analytics %PORT%" dir=in action=allow protocol=TCP localport=%PORT% profile=any
if errorlevel 1 (
  echo [!] Gagal menambah aturan firewall.
  pause
  exit /b 1
)

echo.
echo [OK] Aturan "Briktru Play Data Analytics %PORT%" terpasang. Skrip ini cukup dijalankan sekali per laptop.
echo      Catatan: jika dulu Windows pernah menanyakan izin untuk "Node.js" dan dijawab Batal/Cancel,
echo      hapus aturan blokir Node.js di "Windows Defender Firewall - Allow an app", karena blokir menang atas izin.
pause
