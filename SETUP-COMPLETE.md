# 🚀 Am2Pm Food Delivery System - SETUP GUIDE

## ✅ FIXES APPLIED

### 1. ✅ CORS Fixed
- Backend now accepts requests from multiple localhost ports:
  - `http://localhost:3000`
  - `http://localhost:5500` (Live Server default)
  - `http://localhost:8000`
  - `http://127.0.0.1:3000`
  - `http://127.0.0.1:8000`

### 2. ✅ Frontend API URLs
- All API calls properly configured to use full URLs: `http://localhost:5000/api`
- Login page: `auth.js` ✅
- Customer page: `index.js` ✅
- Admin page: `admin.js` ✅

### 3. ✅ Database Configuration
- Database name: `am2pm`
- User: `root`
- Password: `root`
- Configured in `.env`

### 4. ✅ Sample Menu Data
- Created `database/seed-menu.sql` with 10 restaurant items
- Ready to import into database

---

## 📋 SETUP STEPS

### Step 1: Start MySQL Server
```bash
# Windows
net start MySQL80
# or 
mysql --version  # to verify MySQL is installed
```

### Step 2: Create Database & Tables
```bash
# Open MySQL command line
mysql -u root -p

# Enter password: root

# In MySQL console:
source D:\Am2Pm\database\schema.sql
```

### Step 3: Add Sample Menu Items
```bash
# In MySQL console (after schema.sql):
source D:\Am2Pm\database\seed-menu.sql
```

### Step 4: Install Backend Dependencies
```bash
cd D:\Am2Pm\backend
npm install
```

### Step 5: Start Backend Server
```bash
cd D:\Am2Pm\backend
npm run dev
```

Expected output:
```
Server running on http://localhost:5000
Database connected successfully
```

### Step 6: Serve Frontend
**Option A: Using Live Server (VS Code)**
- Right-click `frontend/login.html`
- Select "Open with Live Server"
- Automatically opens on `http://localhost:5500`

**Option B: Using Python**
```bash
cd D:\Am2Pm\frontend
python -m http.server 3000
```
Then open: `http://localhost:3000/login.html`

**Option C: Using npx serve**
```bash
cd D:\Am2Pm\frontend
npx serve
```

---

## 🧪 TESTING

### Test 1: Check Backend Health
```
GET http://localhost:5000/api/health
```
Expected: `{ success: true, message: 'Server is running' }`

### Test 2: Check Menu API
```
GET http://localhost:5000/api/menu
```
Expected: Array of 10 menu items with names, prices, categories

### Test 3: Login (Admin)
1. Open frontend login page
2. Enter:
   - Email/Username: `niluextra`
   - Password: `Nilay@2005`
3. Should redirect to `admin-dashboard.html` (or `admin.html`)

### Test 4: Login (Customer)
1. Go back to login
2. Register new customer with any email/password
3. Should redirect to `index.html` (customer homepage)
4. Menu items should load with prices and categories

### Test 5: Menu Display
- Verify 10 menu items appear on customer page
- Each item shows: Name, Category, Price, "Add to Cart" button
- Filter by category should work

---

## 🐛 TROUBLESHOOTING

### Error: "MySQL is not found in PATH"
- Install MySQL Community Server: https://dev.mysql.com/downloads/mysql/
- During installation, select "Add MySQL to PATH"
- Restart terminal after installation

### Error: "NetworkError when attempting to fetch resource"
- Check backend is running on `http://localhost:5000`
- Check CORS is enabled (FIXED ✅)
- Open DevTools (F12) → Console for detailed error
- Verify frontend is served via HTTP (not file://)

### Error: "Cannot connect to database"
- Verify MySQL is running: `mysql -u root -p`
- Verify password is `root`
- Verify database exists: `SHOW DATABASES;`
- Run schema.sql and seed-menu.sql

### Menu items not showing
- Check if seed-menu.sql was imported: `SELECT * FROM menu_items;`
- Run: `source D:\Am2Pm\database\seed-menu.sql`

### Login fails
- Verify admin exists: `SELECT * FROM admins;`
- Check password is hashed correctly (should start with $2b)
- Try demo credentials: `niluextra / Nilay@2005`

---

## 🎯 QUICK TERMINAL COMMANDS

```bash
# Terminal 1: Start MySQL (if needed)
net start MySQL80

# Terminal 2: Start Backend
cd D:\Am2Pm\backend
npm run dev

# Terminal 3: Serve Frontend  
cd D:\Am2Pm\frontend
python -m http.server 3000

# Terminal 4: Access MySQL
mysql -u root -p
# Password: root
```

---

## 📁 PROJECT STRUCTURE

```
D:\Am2Pm\
├── backend/
│   ├── server.js (FIXED: CORS enabled)
│   ├── .env (FIXED: DB name = am2pm)
│   ├── package.json
│   ├── controllers/
│   │   ├── authController.js (Smart login: admin + user detection)
│   │   └── menuController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── menuRoutes.js
│   └── config/database.js
│
├── frontend/
│   ├── login.html
│   ├── index.html (Customer page)
│   ├── admin-dashboard.html
│   ├── js/
│   │   ├── auth.js (FIXED: Full API URLs)
│   │   ├── index.js (FIXED: Full API URLs)
│   │   └── admin.js (FIXED: Full API URLs)
│   ├── css/
│   │   ├── auth.css
│   │   ├── index.css
│   │   └── admin.css
│   └── assets/
│       └── logo.jpg
│
├── database/
│   ├── schema.sql (MySQL tables)
│   └── seed-menu.sql (CREATED: Sample data)
│
└── README.md
```

---

## ✨ FEATURES WORKING

✅ Smart Login - Single login detects admin vs customer  
✅ Menu Display - shows all items with filters  
✅ Add to Cart - customer functionality  
✅ Admin Dashboard - analytics and management  
✅ CORS - frontend-backend communication  
✅ JWT Tokens - authentication  
✅ Responsive Design - works on mobile and desktop  

---

## 🔐 DEFAULT CREDENTIALS

**Admin:**
- Username: `niluextra`
- Email: `niluextra@admin.com`
- Password: `Nilay@2005`

---

## 📞 SUPPORT

If you encounter issues:
1. Check terminal output for error messages
2. Open DevTools (F12) in browser → Console tab
3. Verify MySQL is running and database exists
4. Ensure all ports are available (5000, 3000/5500)

Happy coding! 🎉
