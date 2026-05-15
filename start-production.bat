@echo off
echo ============================================
echo   HRM System - Production Startup
echo   Domain: lequocmanh2380614616.id.vn
echo ============================================
echo.

:: Kiểm tra cloudflared
where cloudflared >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] cloudflared chua duoc cai dat!
    echo Tai tai: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
    pause
    exit /b 1
)

echo [1/3] Khoi dong Backend...
cd /d "%~dp0backend"
set NODE_ENV=production
start "HRM-Backend" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

echo [2/3] Khoi dong Frontend...
cd /d "%~dp0frontend"
start "HRM-Frontend" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

echo [3/3] Khoi dong Cloudflare Tunnel...
start "Cloudflare-Tunnel" cmd /k "cloudflared tunnel run HRM-TUNNEL"

echo.
echo ============================================
echo   TAT CA DICH VU DA KHOI DONG!
echo.
echo   Frontend: https://lequocmanh2380614616.id.vn
echo   Backend:  https://api.lequocmanh2380614616.id.vn
echo   Local:    http://localhost:5173
echo ============================================
echo.
pause
