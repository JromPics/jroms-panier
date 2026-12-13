@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is required. & pause & exit /b 1)
if not exist node_modules\vite\package.json (
  call npm.cmd install
  if errorlevel 1 (pause & exit /b 1)
)
call npm.cmd run dev
pause
