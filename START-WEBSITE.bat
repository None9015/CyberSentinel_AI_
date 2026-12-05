@echo off
setlocal
cd /d "%~dp0"
title Cyber Sentinel AI - Startup
set "NODE_EXE=node.exe"
where node.exe >nul 2>nul
if errorlevel 1 (
  if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
)
"%NODE_EXE%" -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)" >nul 2>nul
if errorlevel 1 (
  echo Node.js 22 or newer is missing or unavailable. Opening the offline website instead.
  goto offline
)
echo Starting Cyber Sentinel AI. Your browser will open automatically.
"%NODE_EXE%" src\launch.js
if errorlevel 1 (
  echo Server startup failed. Opening the offline website instead.
  goto offline
)
exit /b 0
:offline
if not exist "%~dp0OPEN-CYBER-SENTINEL.html" (
  echo Missing HTML file. Extract the complete ZIP before running this launcher.
  pause
  exit /b 1
)
start "" "%~dp0OPEN-CYBER-SENTINEL.html"
exit /b 0
