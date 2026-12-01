@echo off
title SHIDRATUL PORTFOLIO V2 - Development Server
if not exist node_modules (
  echo Dependencies are missing. Run setup.bat first.
  pause
  exit /b 1
)
npm run dev
pause
