@echo off
REM Am2Pm Food Delivery System - Quick Start Script
REM This script helps you run all necessary commands

echo.
echo =========================================
echo   Am2Pm Food Delivery System
echo   Quick Start
echo =========================================
echo.

echo [1/3] Starting MySQL...
net start MySQL80 >nul 2>&1
if errorlevel 1 (
    echo WARNING: MySQL might not be running
    echo Please start MySQL manually using:
    echo   net start MySQL80
    echo   OR open MySQL Command Line from Start Menu
    pause
) else (
    echo ✓ MySQL started
)

echo.
echo [2/3] Starting Backend Server...
echo.
echo Navigate to another PowerShell and run:
echo   cd D:\Am2Pm\backend
echo   npm run dev
echo.
echo Then press Enter to continue...
pause

echo.
echo [3/3] Starting Frontend...
echo.
echo Choose one option:
echo.
echo Option A: Live Server (easiest)
echo   - Right-click frontend/login.html in VS Code
echo   - Select "Open with Live Server"
echo.
echo Option B: Python Server
echo   - cd D:\Am2Pm\frontend
echo   - python -m http.server 3000
echo.
echo Option C: npx serve
echo   - cd D:\Am2Pm\frontend
echo   - npx serve
echo.
echo When ready, open browser to:
echo   http://localhost:5500/login.html (Live Server)
echo   OR http://localhost:3000/login.html (Python)
echo.
pause

echo.
echo ✓ Setup complete!
echo.
echo Test Credentials:
echo   Username: niluextra
echo   Password: Nilay@2005
echo.
pause
