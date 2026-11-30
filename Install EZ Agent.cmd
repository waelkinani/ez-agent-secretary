@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title EZ Agent Secretary
echo EZ Agent Secretary
echo Made by EZTeck
echo.
echo This installer checks for Node.js, runs setup, installs packages,
echo starts the app, and opens it in your browser.
echo.

where node >nul 2>&1
if errorlevel 1 goto NeedNode
goto HaveNode

:NeedNode
echo Node.js was not found.
echo This script can install Node.js 22 LTS using winget.
echo Windows will ask you to approve the install.
echo.
pause
where winget >nul 2>&1
if errorlevel 1 (
  echo winget was not found. Open https://nodejs.org and install the LTS version 22 or newer,
  echo then run this file again.
  echo.
  pause
  exit /b 1
)
winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
if errorlevel 1 (
  echo The Node.js install did not finish. You can install it from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
set "PATH=%PATH%;%ProgramFiles%\nodejs;%LocalAppData%\Programs\node"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was installed, but this window cannot see it yet.
  echo Close this window and double-click Install EZ Agent.cmd again.
  pause
  exit /b 1
)

:HaveNode
for /f "tokens=1 delims=v" %%v in ('node -v') do set "NODEVER=%%v"
echo Found Node.js %NODEVER%
echo.
call npm run setup
if errorlevel 1 (
  echo Setup failed. See the message above.
  pause
  exit /b 1
)
echo.
echo Installing packages. This can take a minute the first time.
call npm install
if errorlevel 1 (
  echo npm install failed. See the message above.
  pause
  exit /b 1
)
echo.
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
echo.
echo The app should open in your browser.
echo Keep the other window open while you use it.
echo Next time, you can double-click Start EZ Agent.cmd
echo.
pause
