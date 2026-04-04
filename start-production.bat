@echo off
title NIS2 Production Server
echo ========================================
echo  NIS2-Panik-Uebersetzer Production
echo ========================================
echo.

cd /d "E:\Antigravity Agent\cyber_portfolio\nis2-panik-uebersetzer"

echo [1/2] Starting Next.js production server...
start /min "NIS2-NextJS" cmd /c "cd /d \"E:\Antigravity Agent\cyber_portfolio\nis2-panik-uebersetzer\" && npx next start"

echo [2/2] Starting Cloudflare Tunnel...
start /min "NIS2-Tunnel" cmd /c "C:\Users\n0l3x\AppData\Local\Microsoft\WinGet\Packages\Cloudflare.cloudflared_Microsoft.Winget.Source_8wekyb3d8bbwe\cloudflared.exe tunnel --config \"E:\Antigravity Agent\cyber_portfolio\nis2-panik-uebersetzer\config.yml\" run"

echo.
echo Both services started (minimized).
echo Next.js:  http://localhost:3000
echo Live:     https://nis2uebersetzer.dc-infosec.de
echo.
echo Close this window - services keep running.
timeout /t 5 /nocheck >nul
