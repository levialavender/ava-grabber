@echo off
title Roblox Avatar Downloader
echo Starting server...

:: Jalankan server.js pakai Node.js biasa
start cmd /k "node server.js"

:: Tunggu 3 detik biar server siap
timeout /t 3 >nul

:: Buka otomatis di browser default
start http://localhost:3000

echo.
echo Server berjalan di http://localhost:3000
echo Tekan CTRL+C di terminal server untuk menghentikan.
pause
