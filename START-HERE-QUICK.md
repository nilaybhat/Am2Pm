# 🚀 3-STEP STARTUP GUIDE

**Status:** ✅ Ready to Launch  
**Est. Time:** 2 minutes  

---

## 🎯 QUICK START

### ✅ BEFORE YOU START (ONE-TIME SETUP)

**Stop if you've never run this before!**

1. **Ensure MySQL is installed**
   ```bash
   mysql --version
   ```
   If error: Install MySQL from https://dev.mysql.com/downloads/mysql/

2. **Database already created?**
   ```bash
   mysql -u root -p root -e "USE am2pm; SHOW TABLES;"
   ```
   If no tables: Run this ONCE:
   ```bash
   mysql -u root -p root < D:\Am2Pm\database\schema.sql
   mysql -u root -p root < D:\Am2Pm\database\seed-menu.sql
   ```

3. **Dependencies installed?**
   ```bash
   cd D:\Am2Pm\backend
   npm install
   ```

---

## 🚀 STARTUP (3 SIMPLE STEPS)

### Terminal 1: Start MySQL
```bash
net start MySQL80
```
**✅ Should return:** `The MySQL80 service is starting...`

### Terminal 2: Start Backend
```bash
cd D:\Am2Pm\backend
npm run dev
```
**✅ Wait for:**
```
✅ Server is running on port 5000
✅ Database connected successfully!
```

### Terminal 3: Start Frontend
```bash
cd D:\Am2Pm\frontend
python -m http.server 3000
```
**✅ Should show:**
```
Serving HTTP on 0.0.0.0 port 3000
```

---

## 🌐 TEST IT!

**Open Browser:**
```
http://localhost:3000/login.html
```

**Login with:**
- Username: `niluextra`
- Password: `Nilay@2005`

**Expected Result:**
- ✅ No errors in console
- ✅ Redirect to admin dashboard
- ✅ Menu items appear

---

## ⚠️ IF SOMETHING GOES WRONG

| Problem | Solution |
|---------|----------|
| **Port 3000 already in use** | Change to 8000: `python -m http.server 8000` |
| **Port 5000 already in use** | Kill process: `netstat -ano \| findstr :5000` then `taskkill /PID <pid> /F` |
| **MySQL connection error** | Run: `net start MySQL80` |
| **Database error** | Reimport: `mysql -u root -p root < D:\Am2Pm\database\schema.sql` |
| **404 on login page** | Check filename: `login.html` (not index.html) |
| **Login fails** | Use: niluextra / Nilay@2005 (not admin@admin.com) |

---

## 🎯 WHAT'S HAPPENING BEHIND THE SCENES?

```
You (Browser)
    ↓ Opens: http://localhost:3000/login.html
    ↓ Enters: niluextra / Nilay@2005
    ↓ JavaScript sends POST to:
    → http://localhost:5000/api/auth/login
    ↓
Express Backend (port 5000)
    ↓ Receives POST at /api/auth/login
    ↓ Checks MySQL database
    ↓ Verifies credentials with Bcrypt
    ↓ Generates JWT tokens
    ↓ Sends response: { accessToken, refreshToken, user type }
    ↓
Frontend receives response
    ↓ Saves tokens to localStorage
    ↓ Checks user type: "admin" or "user"
    ↓ Redirects to correct dashboard
    ↓
You see: Admin Dashboard with menu items ✅
```

---

## 📋 SYSTEM ARCHITECTURE

```
PORT 3000                  PORT 5000                 PORT 3306
┌─────────────────┐       ┌──────────────┐          ┌────────┐
│   FRONTEND      │       │   BACKEND    │          │ MYSQL  │
├─────────────────┤       ├──────────────┤          ├────────┤
│ login.html ──┐ │       │ Express App  │◄─CORS────│ am2pm  │
│ index.html   ├─┼──POST──┤ /api/auth    │          │ db     │
│ admin.html   │ │◄──────┤ /api/menu    │◄─Query──│        │
│ js files   ──┤ │ JSON  │ /api/orders  │          │        │
└─────────────────┘       │ ... (routes)│          └────────┘
                          └──────────────┘
```

---

## ✅ SUCCESS INDICATORS

**Backend Console Should Show:**
```
2025-03-27T15:30:45.123Z - GET /api/health
2025-03-27T15:30:46.456Z - POST /api/auth/login
2025-03-27T15:30:46.789Z - GET /api/menu
```

**Browser Console Should Show:**
```
(No red errors)
(No NetworkError)
Just normal logs
```

**Browser Network Tab Should Show:**
```
POST /api/auth/login → 200 OK
GET /api/menu → 200 OK
```

---

## 🎯 DONE!

Your entire food delivery system is now up and running!

- ✅ Backend communicating with frontend across ports
- ✅ Frontend calling backend APIs
- ✅ Database queries working
- ✅ Login authentication system active
- ✅ Menu items loading

**Next Steps:**
1. Test different user types (admin vs customer)
2. Test orders workflow
3. Test menu management
4. Deploy when ready

---

**Status:** ✅ **READY TO GO**  
**Time to Startup:** ~2 minutes
