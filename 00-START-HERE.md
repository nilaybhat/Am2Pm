# 🚀 Am2Pm Food Delivery - STEP-BY-STEP FIX GUIDE

## SITUATION

- ✅ Backend running on `http://localhost:5000`
- ✅ MySQL database connected
- ❌ Frontend shows "NetworkError when attempting to fetch resource"
- ❌ Frontend cannot reach backend APIs

---

## ROOT CAUSE

**The frontend is likely being opened via `file://` URL instead of `http://`**

When you double-click `login.html`, it opens with `file:///` protocol, which:
- Cannot make HTTP requests to backend (browser security)
- CORS headers don't apply
- Network calls fail with "NetworkError"

**SOLUTION:** Serve frontend through HTTP server

---

## 3-STEP FIX

### STEP 1: Start MySQL (Once)

```bash
# Option A: Command Prompt
net start MySQL80

# Option B: PowerShell (as Admin)
Start-Service MySQL80
```

**Verify it works:**
```bash
mysql -u root -p root -e "SELECT 1;"
```
Should return: `1`

---

### STEP 2: Start Backend Server

**Terminal/PowerShell Window 1:**

```bash
cd D:\Am2Pm\backend
npm install   # First time only
npm run dev
```

**Expected Output:**
```
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║         🍕 Am2Pm Food Delivery System                ║
║                   Backend Server                     ║
║                                                       ║
║  ✅ Server is running on port 5000                  ║
║  📍 API Base URL: http://localhost:5000/api        ║
║  🔒 Environment: development                         ║
║                                                       ║
║  Company: Am2Pm                                       ║
║  ...
║                                                       ║
║  ✅ Database connected successfully!                ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
```

**If you see errors:**
- "Database connection failed" → Check MySQL is running
- "Port 5000 already in use" → Kill other processes on port 5000
- Other errors → Check terminal output carefully

---

### STEP 3: Serve Frontend via HTTP

**Choose ONE of these options:**

#### Option A: Live Server (RECOMMENDED - Easiest)

1. Open `D:\Am2Pm\frontend\login.html` in VS Code
2. Right-click the file tab
3. Select **"Open with Live Server"**
4. Browser opens automatically at: `http://localhost:5500/login.html`

✅ That's it! Frontend is now on HTTP!

---

#### Option B: Python HTTP Server

**Terminal/PowerShell Window 2:**

```bash
cd D:\Am2Pm\frontend
python -m http.server 3000
```

**Output:**
```
Serving HTTP on 0.0.0.0 port 3000 (http://0.0.0.0:3000/)
```

Then open: **`http://localhost:3000/login.html`**

---

#### Option C: npx serve

**Terminal/PowerShell Window 2:**

```bash
cd D:\Am2Pm\frontend
npx serve
```

**Output:**
```
   ┌────────────────────────────────────────┐
   │   Accepting connections at:            │
   │   http://localhost:3000                │
   └────────────────────────────────────────┘
```

Then open: **`http://localhost:3000/login.html`**

---

## ✅ VERIFY IT'S WORKING

### Check 1: Can You See Login Page?
- URL should show: `http://localhost:3000` (or 5500) ✅
- Login form should display with:
  - Email/Username input
  - Password input
  - Login button
  - Register tab

### Check 2: Open DevTools (F12)
- Console tab should be EMPTY (no red errors) ✅
- Network tab should show no failed requests ✅

### Check 3: Try Logging In

**Credentials:**
- Username: `niluextra`
- Password: `Nilay@2005`

**Expected Result:**
- Page redirects to: `http://localhost:3000/admin-dashboard.html`
- Admin dashboard displays
- Menu items and analytics show

**If login fails:**
- Check DevTools Console for error message
- Look at backend console for error details
- Verify backend is running on http://localhost:5000

---

## 🎯 ALL FILES ALREADY HAVE CORRECT CONFIGURATION

| File | Config | Status |
|------|--------|--------|
| `backend/server.js` | CORS enabled for multiple ports | ✅ |
| `frontend/js/auth.js` | API_BASE_URL = 'http://localhost:5000/api' | ✅ |
| `frontend/js/index.js` | API_BASE_URL = 'http://localhost:5000/api' | ✅ |
| `frontend/js/admin.js` | API_BASE_URL = 'http://localhost:5000/api' | ✅ |
| `backend/.env` | DB_NAME=am2pm, DB_PASSWORD=root | ✅ |
| `backend/config/database.js` | Connection pool configured | ✅ |

**No code changes needed!** ✨

---

## 🧪 COMPLETE TEST FLOW

### 1. Backend Health Check
Open in browser: **`http://localhost:5000/api/health`**

Should show:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-03-27T10:30:45.123Z"
}
```

### 2. Menu API Check  
Open in browser: **`http://localhost:5000/api/menu`**

Should show:
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": 1,
      "name": "Tawa Roti",
      "category": "Roti",
      "price": 5,
      "is_available": true
    },
    ...
  ]
}
```

### 3. Actual Login Test
1. Open: **`http://localhost:3000/login.html`**
2. DevTools open (F12) → Console tab
3. Network tab visible
4. Enter credentials:
   - Username: `niluextra`
   - Password: `Nilay@2005`
5. Click Login
6. Should see POST request to `http://localhost:5000/api/auth/login`
7. Should redirect to admin dashboard
8. No red errors in console

---

## ⚠️ COMMON ISSUES & QUICK FIXES

| Error | Solution |
|-------|----------|
| "MySQL is not found in PATH" | Install MySQL: https://dev.mysql.com/downloads/mysql/ |
| `connect ECONNREFUSED` | Start MySQL: `net start MySQL80` |
| "Port 5000 already in use" | `taskkill /IM node.exe /F` then restart backend |
| Frontend shows `file:///` URL | Use Live Server or Python http.server (not double-click!) |
| "NetworkError" in console | Make sure frontend is on `http://` (3000, 5500, 8000) not `file://` |
| Login doesn't work | Check backend console for error details |
| Menu doesn't show | Run: `mysql -u root -p root < D:\Am2Pm\database\seed-menu.sql` |

---

## 📋 FINAL CHECKLIST

Before saying "it's working", verify:

- [ ] MySQL running: `net start MySQL80` ✅
- [ ] Backend running: `http://localhost:5000/api/health` shows response ✅
- [ ] Frontend URL starts with `http://` (not `file://`) ✅
- [ ] Frontend on port 3000, 5500, or 8000 ✅
- [ ] DevTools Console clear of red errors ✅
- [ ] Menu API returns 10 items: `http://localhost:5000/api/menu` ✅
- [ ] Can login with `niluextra / Nilay@2005` ✅
- [ ] Redirected to admin dashboard ✅

---

## 📺 VISUAL GUIDE

```
┌─────────────────────────────────────────────────────────┐
│ YOUR COMPUTER                                           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────┐      ┌──────────────────┐       │
│  │   MySQL 3306     │      │   Backend 5000   │       │
│  │  (Database)      │◄────►│  (Express.js)    │       │
│  └──────────────────┘      └──────────────────┘       │
│                                    △                    │
│                                    │ CORS              │
│                                    │ Enabled           │
│                                    ▼                    │
│  ┌──────────────────────────────────────────┐         │
│  │   Frontend 3000/5500/8000 (HTTP)         │         │
│  │   ✅ http://localhost:3000/login.html    │         │
│  │   ✅ Login Form + Menu + Orders          │         │
│  │   ✅ Can fetch data from Backend         │         │
│  └──────────────────────────────────────────┘         │
│                                                         │
│  ❌ WRONG way:                                          │
│     file:///D:/Am2Pm/frontend/login.html               │
│     (Cannot access backend - browser security)         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🎉 SUCCESS!

Once all steps are complete:
- ✅ Frontend and backend communicate perfectly
- ✅ Login works for admin and customers
- ✅ Menu displays correctly
- ✅ No NetworkError
- ✅ System works like a real food delivery app

---

## 💡 NEXT STEPS

1. **Test Admin Features:**
   - Login with `niluextra / Nilay@2005`
   - Check admin dashboard
   - Try ordering features

2. **Register Customer:**
   - Go to Register tab
   - Create new customer account
   - Login with customer credentials
   - Should see customer homepage

3. **Test Orders:**
   - Add items to cart
   - Checkout
   - View order history

---

**You're all set! Start your system now!** 🍕

If issues persist, check:
1. Backend terminal for error messages
2. DevTools Console (F12) for JavaScript errors
3. Network tab to see failed requests
4. MySQL connection with: `mysql -u root -p root -e "SELECT 1;"`

