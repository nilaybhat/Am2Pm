# 🧪 QUICK TEST GUIDE - Frontend-Backend Integration

**Status:** ✅ All Fixes Applied  
**Date:** March 27, 2026

---

## 🚀 STEP 1: Start Backend (Terminal 1)

```bash
cd D:\Am2Pm\backend
npm run dev
```

**Wait for this message:**
```
✅ Server is running on port 5000
✅ Database connected successfully!
```

✅ If you see this, backend is ready!

---

## 🌐 STEP 2: Test Backend API Directly

Open these in your browser to verify backend is responding:

### Test 1: Health Check
```
http://127.0.0.1:5000/api/health
```
Should return:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "..."
}
```

### Test 2: Menu Items
```
http://127.0.0.1:5000/api/menu
```
Should return:
```json
{
  "success": true,
  "count": 10,
  "data": [
    { "id": 1, "name": "Tawa Roti", "price": 5, ... },
    { "id": 2, "name": "Rumali Roti", "price": 7, ... },
    ...
  ]
}
```

✅ If you see these, backend APIs work!

---

## 💻 STEP 3: Start Frontend (Live Server)

**Option A: VS Code Live Server (Recommended)**
1. Open `frontend/login.html` in VS Code
2. Right-click on the file
3. Select **"Open with Live Server"**
4. Browser opens automatically at: `http://127.0.0.1:5500/frontend/login.html`

**Option B: Python HTTP Server**
```bash
cd D:\Am2Pm\frontend
python -m http.server 5500
```
Then open: `http://127.0.0.1:5500/login.html`

✅ Login page should load without errors!

---

## 🔓 STEP 4: Test Login

1. **Frontend page is open?** ✅
2. **Click "Login" tab** (if on Register)
3. **Fill in credentials:**
   - Email/Username: `niluextra`
   - Password: `Nilay@2005`
4. **Click "Login" button**

**Expected (F12 Network Tab):**
- POST request to: `http://127.0.0.1:5000/api/auth/login`
- Status: **200 OK**
- Response contains: `accessToken`, `refreshToken`, `data.type: "admin"`

**Expected Result:**
- ✅ Page redirects to `admin-dashboard.html`
- ✅ Admin dashboard loads
- ✅ Menu items display (10 items)
- ✅ No errors in console (F12)

---

## 📊 STEP 5: Verify Full Integration

**Check these in browser console (F12):**

### Console Tab (Should be clean!)
```
✅ No "NetworkError" messages
✅ No "CORS" errors
✅ No "404" errors
```

### Network Tab (Monitor requests)
```
POST /api/auth/login → 200 ✅
GET /api/menu → 200 ✅
(Any other requests → 200 ✅)
```

### Application Tab → LocalStorage
```
accessToken: "eyJhbGciOiJIUzI1NiIs..." ✅
refreshToken: "eyJhbGciOiJIUzI1NiIs..." ✅
user: {"id": 1, "name": "...", "type": "admin"} ✅
```

✅ If all these pass, integration is working perfectly!

---

## 🎯 SUCCESS CHECKLIST

- [ ] Backend runs on port 5000 with no errors
- [ ] http://127.0.0.1:5000/api/health returns 200
- [ ] http://127.0.0.1:5000/api/menu returns 200 with 10 items
- [ ] Frontend opens on port 5500 with Live Server
- [ ] Login form displays without errors
- [ ] Login sends POST to http://127.0.0.1:5000/api/auth/login
- [ ] Login response includes accessToken and user.type
- [ ] Page redirects to admin-dashboard.html
- [ ] Admin dashboard loads with menu items
- [ ] Console (F12) has no NetworkError messages
- [ ] localStorage contains tokens after login

**If all checked ✅ - YOUR SYSTEM IS WORKING!**

---

## ⚠️ IF SOMETHING GOES WRONG

### Problem: NetworkError in Console
**Solution:**
1. Verify backend is running: `npm run dev`
2. Verify no port conflicts: `netstat -ano | findstr :5000`
3. Hard refresh browser: **Ctrl+Shift+Del** (clear cache) then **Ctrl+R**
4. Restart backend

### Problem: CORS Error
**Solution:**
1. Verify backend has updated CORS (check server.js)
2. Verify frontend uses: `http://127.0.0.1:5000/api` (not localhost)
3. Restart backend with new configuration

### Problem: 404 on /api/menu
**Solution:**
1. Check routes are connected in server.js
2. Verify menuRoutes.js exists
3. Restart backend

### Problem: Login fails with "Invalid credentials"
**Solution:**
1. Verify using: `niluextra` / `Nilay@2005`
2. Check database has admin user:
   ```bash
   mysql -u root -p root -e "USE am2pm; SELECT * FROM admins;"
   ```
3. If no user, reimport database

### Problem: 401 Unauthorized
**Solution:**
1. Clear localStorage: F12 → Application → LocalStorage → Clear
2. Try login again
3. If still fails, check password hash in database

---

## 📋 QUICK REFERENCE

| Item | Value |
|------|-------|
| **Backend URL** | http://127.0.0.1:5000 |
| **Backend API** | http://127.0.0.1:5000/api |
| **Frontend URL** | http://127.0.0.1:5500 |
| **Admin Username** | niluextra |
| **Admin Password** | Nilay@2005 |
| **Menu Items** | 10 pre-loaded |
| **DB User** | root |
| **DB Password** | root |
| **DB Name** | am2pm |

---

## 🎉 YOU'RE DONE!

Once all checks pass, your frontend-backend integration is complete and working!

**Next Steps:**
- Explore admin dashboard features
- Test menu management
- Test order creation
- Create customer test account
- Test payment flow (if configured)

---

**Last Updated:** March 27, 2026  
**Status:** ✅ Ready for Testing  
**Support:** See FIX-SUMMARY.md for detailed documentation
