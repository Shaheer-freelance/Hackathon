@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js LTS from https://nodejs.org & pause & exit /b 1)
start "" /b cmd /c "timeout /t 2 >nul & start http://localhost:3000"
node backend\server.js
pause
