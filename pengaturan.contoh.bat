@echo off
rem Contoh pengaturan khusus Laptop Server ini.
rem Cara pakai: salin file ini menjadi pengaturan.bat (di folder yang sama), lalu ubah nilainya.
rem pengaturan.bat dibaca start.bat dan tidak ikut git, jadi aman saat git pull.
rem Jangan beri tanda kutip di sekitar nilai; spasi di dalam path boleh.

rem Folder hasil ekspor (laporan PDF, rekap Excel, arsip). Tiap ekspor membuat subfolder "<tanggal> <jam> <perusahaan>".
rem Bawaan bila baris ini dihapus: Dokumen\Briktru Ekspor
set EKSPOR_DIR=D:\Briktru\Hasil Ekspor

rem PIN konsol GM (samakan dengan PIN admin Kiosk). Hapus "rem" di depan untuk mengaktifkan.
rem set GM_PIN=2468
