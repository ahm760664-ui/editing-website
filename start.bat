@echo off
title ProLens Studio Ultimate Pro - Local Server
cd /d "%~dp0"
echo.
echo   ProLens Studio Ultimate Pro
echo   ---------------------------
where python >nul 2>nul
if %errorlevel%==0 (
  echo   [Server: python http.server on port 8765]
  start /b python -m http.server 8765
  goto open
)
where py >nul 2>nul
if %errorlevel%==0 (
  echo   [Server: py http.server on port 8765]
  start /b py -m http.server 8765
  goto open
)
echo   [Python not found - using built-in PowerShell server]
start /b powershell -ExecutionPolicy Bypass -File "%~dp0serve.ps1"

:open
timeout /t 2 /nobreak >nul
start "" http://localhost:8765/index.html
echo.
echo   Running at http://localhost:8765
echo   Close this window to stop the server.
echo.
pause >nul
