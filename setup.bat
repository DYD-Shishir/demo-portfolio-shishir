@echo off
title SHIDRATUL PORTFOLIO V2 - Setup
echo.
echo  SHIDRATUL SHISHIR - Portfolio V2
echo  Installing project dependencies...
echo.
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js and npm were not found.
  echo Install the LTS version from https://nodejs.org/
  pause
  exit /b 1
)
npm install
if errorlevel 1 (
  echo.
  echo Dependency installation failed. Check your internet connection and try again.
  pause
  exit /b 1
)
echo.
echo Setup complete. Run start.bat to launch the development server.
pause
