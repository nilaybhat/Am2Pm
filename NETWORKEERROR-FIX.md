# 🔧 Am2Pm Food Delivery - NETWORKERROR FIX GUIDE

## ❌ THE PROBLEM

**Error Message:**
```
NetworkError when attempting to fetch resource
```

**What This Means:**
- Frontend is trying to contact backend
- Backend is NOT responding
- Communication is blocked

---

## 🎯 ROOT CAUSES & SOLUTIONS

### CAUSE #1: Frontend Opened via `file://` ⚠️

**How to Check:**
- Look at browser URL bar
- Does it say `file:///D:/Am2Pm/frontend/login.html`? ❌ WRONG!
- Should say `http://localhost:xxxx/login.html`? ✅ CORRECT!

**Why It's Wrong:**
- Browsers block HTTP requests from `file://` for security
- CORS only works with `http://` and `https://`

**How to Fix:**
```bash
# DO NOT do this:
❌ Double-click D:\Am2Pm\frontend\login.html

# DO this instead:

# Option 1: Live Server (Easiest)
  - Open VS Code
  - Right-click frontend/login.html
  - Select "Open with Live Server"
  - Opens at http://localhost:5500 ✅

# Option 2: Python Server
  cd D:\Am2Pm\frontend
  python -m http.server 3000
  Then open: http://localhost:3000/login.html ✅

# Option 3: npx serve
  cd D:\Am2Pm\frontend
  npx serve
  Then open: http://localhost:3000/login.html ✅
```

---

### CAUSE #2: Backend Not Running ⚠️

**How to Check:**
Open browser: `http://localhost:5000/api/health`

- Shows JSON response? ✅ Backend is running
- Connection refused error? ❌ Backend is NOT running

**How to Fix:**
```bash
cd D:\Am2Pm\backend
npm run dev
```

Expected output:
```
🍕 Am2Pm Food Delivery System - Backend Server
✅ Server is running on port 5000
✅ Database connected successfully!
```

If you see errors:
1. Check MySQL is running: `net start MySQL80`
2. Check database exists: `mysql -u root -p root -e "USE am2pm;"`
3. Check .env file has correct credentials

---

### CAUSE #3: Backend Can't Connect to MySQL ⚠️

**How to Check:**
Look at backend console output. If you see:
```
❌ Database connection failed: connect ECONNREFUSED 127.0.0.1:3306
```

**How to Fix:**
```bash
# Start MySQL service
net start MySQL80

# Verify connection
mysql -u root -p root -e "SELECT 1;"

# If that fails, check credentials in backend/.env
# Should be:
# DB_USER=root
# DB_PASSWORD=root
# DB_NAME=am2pm
```

---

### CAUSE #4: CORS Still Blocked ⚠️

**How to Check:**
1. Open browser DevTools: `F12`
2. Go to Console tab
3. Look for CORS error like:
```
Cross-Origin Request Blocked: 
The Same Origin Policy disallows reading the remote resource 
at http://localhost:5000/api/auth/login
```

**How to Fix:**
Backend CORS is already configured for:
- `http://localhost:3000`
- `http://localhost:5500` (Live Server)
- `http://localhost:8000`
- `http://127.0.0.1:3000`
- `http://127.0.0.1:8000`

If still blocked, check:
1. Backend is running: `http://localhost:5000/api/health`
2. Frontend on correct port (3000, 5500, or 8000)
3. No typos in API URLs

---

### CAUSE #5: API URL Configuration Wrong ⚠️

**How to Check:**
Open DevTools → Network tab → Try login → Look at failed request URL

Should show: `http://localhost:5000/api/auth/login`

**Verify in Code:**
```js
// File: frontend/js/auth.js
const API_BASE_URL = 'http://localhost:5000/api';  ✅ CORRECT

// Should NOT be:
const API_BASE_URL = '/api';                       ❌ WRONG
const API_BASE_URL = 'localhost:5000/api';         ❌ WRONG
const API_BASE_URL = 'http://localhost/api';       ❌ WRONG
```

All files already have correct URL:
- ✅ frontend/js/auth.js
- ✅ frontend/js/index.js
- ✅ frontend/js/admin.js

---

## ✅ COMPLETE WORKING SETUP

### Terminal 1: MySQL
```bash
net start MySQL80
```

### Terminal 2: Backend
```bash
cd D:\Am2Pm\backend
npm install
npm run dev
```

Wait for output:
```
✅ Server is running on port 5000
✅ Database connected successfully!
```

### Terminal 3: Frontend
```bash
# Choose ONE:

# Option A: Live Server (VS Code)
Right-click frontend/login.html → Open with Live Server

# Option B: Python
cd D:\Am2Pm\frontend
python -m http.server 3000

# Option C: npx
cd D:\Am2Pm\frontend
npx serve
```

### Terminal 4: Test (Optional)
```bash
node D:\Am2Pm\backend\diagnostic.js
```

---

## 🧪 VERIFICATION CHECKLIST

After setup, verify each step:

- [ ] Can you ping backend? `http://localhost:5000/api/health`
- [ ] Can you see menu? `http://localhost:5000/api/menu`
- [ ] Frontend URL starts with `http://` (not `file://`)?
- [ ] Frontend port is in CORS whitelist (3000, 5500, 8000)?
- [ ] Backend console shows "✅ Database connected successfully!"?
- [ ] Frontend console has no red errors in DevTools?

---

## 🎯 FINAL TEST

1. **Open Frontend:**
   - Live Server: `http://localhost:5500/login.html`
   - Or Python: `http://localhost:3000/login.html`

2. **Open DevTools:** Press `F12`

3. **Go to Network Tab**

4. **Try Login:**
   - Username: `niluextra`
   - Password: `Nilay@2005`

5. **Look for Request:**
   - Should see POST request to `http://localhost:5000/api/auth/login`
   - Status: `200` (green) ✅

6. **Expected Result:**
   - Redirects to `admin-dashboard.html`
   - No errors in console

---

## 📋 TROUBLESHOOTING COMMANDS

```bash
# Check if MySQL is running
mysql -u root -p root -e "SELECT 1;"

# Check if database exists
mysql -u root -p root -e "SHOW DATABASES;" | findstr am2pm

# Check if menu items exist
mysql -u root -p root -e "USE am2pm; SELECT COUNT(*) FROM menu_items;"

# Restart MySQL
net stop MySQL80
net start MySQL80

# Kill process on port 5000 (if backend won't start)
netstat -ano | findstr :5000
taskkill /PID [PID_NUMBER] /F

# Test backend directly
curl http://localhost:5000/api/health
```

---

## 🚀 QUICK START (Copy & Paste)

### PowerShell 1:
```powershell
net start MySQL80; node D:\Am2Pm\backend\diagnostic.js
```

### PowerShell 2:
```powershell
cd D:\Am2Pm\backend; npm run dev
```

### PowerShell 3:
```powershell
cd D:\Am2Pm\frontend; python -m http.server 3000
```

Then open: **http://localhost:3000/login.html**

---

## 💡 REMEMBER

| Check | Should Be |
|-------|-----------|
| Frontend URL | `http://localhost:3000` (NOT `file://`) |
| Backend Running | `http://localhost:5000/api/health` = Response |
| MySQL Running | `net start MySQL80` succeeded |
| Database | `am2pm` exists and has `menu_items` table |
| API Config | `const API_BASE_URL = 'http://localhost:5000/api'` |

---

## ✨ If All Else Fails

1. **Fresh Start:**
   ```bash
   # Kill all Node processes
   taskkill /IM node.exe /F
   
   # Restart MySQL
   net stop MySQL80
   net start MySQL80
   
   # Reimport database
   mysql -u root -p root < D:\Am2Pm\database\schema.sql
   mysql -u root -p root < D:\Am2Pm\database\seed-menu.sql
   
   # Start backend fresh
   cd D:\Am2Pm\backend
   npm run dev
   ```

2. **Check Backend Logs:**
   - Look for any error messages
   - Report them to development team

3. **Check DevTools Console:**
   - Open `F12` → Console
   - Look for error messages
   - Share exact error in bug report

---

## 🎉 EXPECTED RESULT

When working correctly:
- ✅ Login page loads without errors
- ✅ Can enter credentials
- ✅ No NetworkError on login attempt
- ✅ Successfully logs in with `niluextra / Nilay@2005`
- ✅ Redirects to admin dashboard
- ✅ Menu items display properly
- ✅ Admin can manage orders and menu

---

**Your system is now fully connected and ready to use!** 🍕
