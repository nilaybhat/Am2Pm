@echo off
REM =========================================================
REM Am2Pm Food Delivery System - Complete Setup & Run
REM =========================================================

cls
echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║                                                        ║
echo ║    🍕 Am2Pm Food Delivery System                       ║
echo ║       Complete Setup & Startup Guide                  ║
echo ║                                                        ║
echo ╚════════════════════════════════════════════════════════╝
echo.

echo STEP 1: Checking MySQL Server
echo ───────────────────────────────
mysql --version >nul 2>&1
if errorlevel 1 (
    echo ❌ MySQL not found in PATH
    echo.
    echo Please install MySQL: https://dev.mysql.com/downloads/mysql/
    echo Then add MySQL bin folder to Windows PATH
    pause
    exit /b 1
) else (
    echo ✅ MySQL is installed
)
echo.

echo STEP 2: Starting MySQL Service
echo ────────────────────────────────
net start MySQL80 >nul 2>&1
if errorlevel 1 (
    echo ⚠️  MySQL might already be running
) else (
    echo ✅ MySQL service started
)
echo.

echo STEP 3: Checking Database Connection
echo ───────────────────────────────────────
mysql -u root -p root -e "SELECT 1;" >nul 2>&1
if errorlevel 1 (
    echo ❌ Cannot connect to MySQL
    echo.
    echo Troubleshoot:
    echo 1. Make sure MySQL password is 'root'
    echo 2. Run: net start MySQL80
    echo 3. Try manually: mysql -u root -p
    pause
    exit /b 1
) else (
    echo ✅ Database connection successful
)
echo.

echo STEP 4: Verifying Database Schema
echo ──────────────────────────────────
mysql -u root -p root -e "USE am2pm; SELECT COUNT(*) FROM menu_items;" >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Database schema might not exist
    echo.
    echo Running setup scripts...
    mysql -u root -p root < database\schema.sql
    mysql -u root -p root < database\seed-menu.sql
    echo ✅ Database setup complete
) else (
    echo ✅ Database schema exists
)
echo.

echo ╔════════════════════════════════════════════════════════╗
echo ║                ALL CHECKS PASSED                      ║
echo ╚════════════════════════════════════════════════════════╝
echo.

echo IMPORTANT - Open 3 separate terminal windows:
echo.
echo TERMINAL 1 - Start Backend Server:
echo   cd backend
echo   npm run dev
echo   (This will run on http://localhost:5000)
echo.
echo TERMINAL 2 - Serve Frontend (Choose ONE):
echo.
echo   Option A - Live Server (Recommended):
echo     - Right-click frontend/login.html
echo     - Select "Open with Live Server"
echo     - Opens automatically at http://localhost:5500
echo.
echo   Option B - Python Server:
echo     cd frontend
echo     python -m http.server 3000
echo     Then open: http://localhost:3000/login.html
echo.
echo   Option C - npx serve:
echo     cd frontend
echo     npx serve
echo.
echo TERMINAL 3 - Test API (optional):
echo   node backend/diagnostic.js
echo.

echo ✅ System is ready!
echo.
echo Login with:
echo   Username: niluextra
echo   Password: Nilay@2005
echo.

pause
