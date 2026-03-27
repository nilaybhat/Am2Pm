@echo off
REM Am2Pm Food Delivery - MySQL Setup Script for Windows

echo.
echo ╔═══════════════════════════════════════════════════════╗
echo ║                                                       ║
echo ║         🍕 Am2Pm Food Delivery System                ║
echo ║              MySQL Database Setup                    ║
echo ║                                                       ║
echo ╚═══════════════════════════════════════════════════════╝
echo.

REM Check if MySQL is installed
where mysql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ MySQL is not found in PATH
    echo.
    echo Please ensure:
    echo 1. MySQL is installed
    echo 2. MySQL bin folder is added to PATH
    echo.
    echo MySQL Download: https://dev.mysql.com/downloads/mysql/
    pause
    exit /b 1
)

echo ✅ MySQL found
echo.

REM Get MySQL credentials
set /p mysql_user="Enter MySQL username (default: root): "
if "%mysql_user%"=="" set mysql_user=root

set /p mysql_password="Enter MySQL password: "

REM Test MySQL connection
mysql -u %mysql_user% -p%mysql_password% -e "SELECT 1;" >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Failed to connect to MySQL
    echo    Please check your username and password
    pause
    exit /b 1
)

echo ✅ Connected to MySQL
echo.

REM Create database and import schema
echo Creating database and importing schema...
mysql -u %mysql_user% -p%mysql_password% < database\schema.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ Database created successfully!
    echo.
    echo ╔═══════════════════════════════════════════════════════╗
    echo ║                    SETUP COMPLETE                     ║
    echo ╚═══════════════════════════════════════════════════════╝
    echo.
    echo ✅ Database: am2pm_fooddelivery
    echo ✅ All tables created
    echo ✅ Default admin inserted
    echo ✅ Sample menu items created
    echo.
    echo 🔓 Login Credentials:
    echo    Username: niluextra
    echo    Email: nilaybhattacharya388@gmail.com
    echo    Password: Nilay@2005
    echo.
    echo 📝 Next Steps:
    echo    1. Update backend\.env with your MySQL password
    echo    2. Install backend dependencies: cd backend ^&^& npm install
    echo    3. Start backend: npm start
    echo    4. Open frontend in browser
    echo.
    pause
) else (
    echo.
    echo ❌ Failed to import database schema
    echo    Please check the SQL file and try again
    pause
    exit /b 1
)
