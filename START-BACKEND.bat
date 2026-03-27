@echo off
REM ============================================
REM Am2Pm Food Delivery - Backend Starter
REM ============================================

cls

echo.
echo ╔════════════════════════════════════════════╗
echo ║  🍕 Am2Pm Food Delivery System            ║
echo ║          Backend Server Starter           ║
echo ╚════════════════════════════════════════════╝
echo.

REM Check if backend folder exists
if not exist "%~dp0backend" (
    echo ❌ Error: Backend folder not found!
    echo.
    echo Expected path: %~dp0backend
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist "%~dp0backend\node_modules" (
    echo ⏳ Installing npm packages...
    cd /d "%~dp0backend"
    call npm install
    if errorlevel 1 (
        echo ❌ npm install failed!
        pause
        exit /b 1
    )
    echo ✅ npm packages installed
    echo.
)

REM Start backend
cd /d "%~dp0backend"

echo 🚀 Starting Backend Server on port 5000...
echo.
echo ⏳ Wait for:
echo    ✅ Server is running on port 5000
echo    ✅ Database connected successfully!
echo.

npm run dev

REM If script gets here, server stopped
echo.
echo ⚠️  Backend server stopped
pause
