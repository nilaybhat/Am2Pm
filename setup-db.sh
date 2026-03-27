#!/bin/bash

# Am2Pm Food Delivery - MySQL Setup Script
# This script sets up the MySQL database automatically

echo "╔═══════════════════════════════════════════════════════╗"
echo "║                                                       ║"
echo "║         🍕 Am2Pm Food Delivery System                ║"
echo "║              MySQL Database Setup                    ║"
echo "║                                                       ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL is not installed. Please install MySQL first."
    echo "   Download from: https://dev.mysql.com/downloads/mysql/"
    exit 1
fi

echo "✅ MySQL found"
echo ""

# Get MySQL credentials
read -p "Enter MySQL username (default: root): " mysql_user
mysql_user=${mysql_user:-root}

read -sp "Enter MySQL password: " mysql_password
echo ""

# Check MySQL connection
mysql -u $mysql_user -p$mysql_password -e "SELECT 1;" > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "❌ Failed to connect to MySQL. Please check your credentials."
    exit 1
fi

echo "✅ Connected to MySQL"
echo ""

# Create database and import schema
echo "Creating database and importing schema..."
mysql -u $mysql_user -p$mysql_password < database/schema.sql

if [ $? -eq 0 ]; then
    echo "✅ Database created successfully!"
    echo ""
    echo "╔═══════════════════════════════════════════════════════╗"
    echo "║                    SETUP COMPLETE                     ║"
    echo "╚═══════════════════════════════════════════════════════╝"
    echo ""
    echo "✅ Database: am2pm_fooddelivery"
    echo "✅ All tables created"
    echo "✅ Default admin inserted"
    echo "✅ Sample menu items created"
    echo ""
    echo "🔓 Login Credentials:"
    echo "   Username: niluextra"
    echo "   Email: nilaybhattacharya388@gmail.com"
    echo "   Password: Nilay@2005"
    echo ""
    echo "📝 Next Steps:"
    echo "   1. Update backend/.env with your MySQL password"
    echo "   2. Install backend dependencies: cd backend && npm install"
    echo "   3. Start backend: npm start"
    echo "   4. Open frontend in browser"
    echo ""
else
    echo "❌ Failed to import database schema"
    exit 1
fi
