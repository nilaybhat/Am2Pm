@echo off
REM ============================================
REM Am2Pm Food Delivery - Automated Startup
REM ============================================

setlocal enabledelayedexpansion

echo.
echo ╔══════════════════════════════════════════════════╗
echo ║                                                  ║
echo ║  🍕 Am2Pm Food Delivery System Startup         ║
echo ║     Automated One-Click Launcher               ║
echo ║                                                  ║
echo ╚══════════════════════════════════════════════════╝
echo.

REM ============================================
REM 1. Check MySQL Service
REM ============================================
echo [1/4] 🔍 Checking MySQL Service...
sc query MySQL80 >nul 2>&1
if errorlevel 1 (
    echo ❌ MySQL80 service not found!
    echo Please install MySQL 8.0 first
    pause
    exit /b 1
)

sc query MySQL80 | find "RUNNING" >nul
if errorlevel 1 (
    echo.
    echo ⏳ Starting MySQL80 service...
    net start MySQL80 >nul 2>&1
    if errorlevel 1 (
        echo ❌ Failed to start MySQL! You may need admin permissions.
        pause
        exit /b 1
    )
    echo ✅ MySQL started
) else (
    echo ✅ MySQL is running
)

timeout /t 2 /nobreak >nul
echo.

REM ============================================
REM 2. Check npm Install
REM ============================================
echo [2/4] 🔍 Checking npm packages...
cd /d "%~dp0backend" 2>nul || (
    echo ❌ Cannot find backend directory!
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo ⏳ Installing npm packages (this may take a minute)...
    call npm install >nul 2>&1
    if errorlevel 1 (
        echo ❌ npm install failed!
        pause
        exit /b 1
    )
    echo ✅ npm packages installed
) else (
    echo ✅ npm packages ready
)

echo.

REM ============================================
REM 3. Check Database Tables
REM ============================================
echo [3/4] 🔍 Checking database...
mysql -u root -p root -e "USE am2pm; SELECT COUNT(*) FROM menu_items;" >nul 2>&1
if errorlevel 1 (
    echo ⏳ Setting up database...
    mysql -u root -p root < "%~dp0database\schema.sql" >nul 2>&1
    if errorlevel 1 (
        echo ❌ Database setup failed!
        pause
        exit /b 1
    )
    mysql -u root -p root < "%~dp0database\seed-menu.sql" >nul 2>&1
    echo ✅ Database setup complete
) else (
    echo ✅ Database ready
)

echo.

REM ============================================
REM 4. Start Services
REM ============================================
echo [4/4] 🚀 Starting services...
echo.
echo ╔══════════════════════════════════════════════════╗
echo ║  OPENING 2 NEW TERMINAL WINDOWS                 ║
echo ║  Backend will start in Terminal 1               ║
echo ║  Frontend will start in Terminal 2              ║
echo ║                                                  ║
echo ║  KEEP BOTH TERMINALS OPEN!                      ║
echo ║  Close one = system stops working               ║
echo ╚══════════════════════════════════════════════════╝
echo.

REM Start Backend
cd /d "%~dp0backend"
start "Backend - Am2Pm (Keep Open)" /d "%~dp0backend" cmd /k "echo. && echo 🚀 Starting Backend... && echo. && npm run dev"

REM Wait for backend to start
timeout /t 3 /nobreak >nul

REM Start Frontend
cd /d "%~dp0frontend"
start "Frontend - Am2Pm (Keep Open)" /d "%~dp0frontend" cmd /k "echo. && echo 🚀 Starting Frontend... && echo. && python -m http.server 3000"

REM Wait for frontend to start
timeout /t 2 /nobreak >nul

echo.
echo ✅ Services started!
echo.
echo ╔══════════════════════════════════════════════════╗
echo ║                                                  ║
echo ║  🌐 OPEN BROWSER & TEST:                        ║
echo ║                                                  ║
echo ║  URL: http://localhost:3000/login.html         ║
echo ║  Username: niluextra                            ║
echo ║  Password: Nilay@2005                           ║
echo ║                                                  ║
echo ║  Expected: Admin Dashboard loads                ║
echo ║  No errors in console (F12)                     ║
echo ║                                                  ║
echo ╚══════════════════════════════════════════════════╝
echo.

REM Open browser automatically
start http://localhost:3000/login.html

echo Press any key to close this window...
pause >nul
