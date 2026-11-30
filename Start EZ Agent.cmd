@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title EZ Agent Secretary
echo EZ Agent Secretary
echo.
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found. Double-click Install EZ Agent.cmd first.
  pause
  exit /b 1
)
if not exist "node_modules\" (
  echo Packages are not installed yet. Double-click Install EZ Agent.cmd first.
  pause
  exit /b 1
)
if not exist ".env.local" (
  call npm run setup
)
echo Starting the app...
start "EZ Agent Secretary" cmd /k "cd /d ""%~dp0"" && npm run dev"
echo Waiting for http://localhost:3000 ...
set /a _tries=0
:Wait
set /a _tries+=1
if %_tries% GTR 45 goto OpenAnyway
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing http://localhost:3000 -TimeoutSec 2; if ($r.StatusCode -ge 200) { exit 0 } } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
  timeout /t 2 /nobreak >nul
  goto Wait
)
:OpenAnyway
start http://localhost:3000
echo The app should open in your browser. Keep the other window open while you use it.
pause
