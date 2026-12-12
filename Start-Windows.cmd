@echo off
cd /d "%~dp0"
where npm.cmd >nul 2>&1 || (echo Install Node.js 24 LTS and try again. & pause & exit /b 1)
if not exist node_modules\.bin\vite.cmd call npm.cmd ci
if errorlevel 1 (pause & exit /b 1)
echo Portfolio http://127.0.0.1:3000/
echo Dashboard http://127.0.0.1:3000/admin
call npm.cmd run dev
pause
