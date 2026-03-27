# 🚀 Am2Pm Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Setup Database (Windows)
```bash
# Run the setup script
setup-db.bat

# Follow prompts to enter MySQL credentials
# Default username: root
```

### Step 2: Configure Backend
```bash
cd backend

# Edit .env file - Update these values:
# DB_PASSWORD=your_mysql_password
# RAZORPAY_KEY_ID=your_key (optional for testing)
# RAZORPAY_KEY_SECRET=your_secret (optional for testing)
```

### Step 3: Install & Start Backend
```bash
# Still in backend folder
npm install
npm start

# Server will start on http://localhost:5000
```

### Step 4: Open Frontend
```bash
# In browser, go to:
http://localhost:5000/backend/../frontend/login.html

# Or if you have Python installed:
cd frontend
python -m http.server 3000

# Then go to: http://localhost:3000/login.html
```

---

## 🔓 Test Credentials

### Admin Login
```
Username: niluextra
Password: Nilay@2005
```

**After Login:** Admin Dashboard at `admin-dashboard.html`

### Customer Login
Register a new account or use these test credentials (after running registration):
```
Email: test@customer.com
Password: Test@2024
```

**After Login:** Customer Homepage at `index.html`

---

## 🧪 Quick Feature Test

### Test Admin Features
1. Login with admin credentials
2. View Dashboard (orders, revenue, expenses)
3. Manage Menu → Add/Edit menu item
4. View Orders → Update order status
5. View Reports → Income, Expenses, Payroll

### Test Customer Features
1. Register new account
2. Browse menu by category
3. Add items to cart
4. Checkout with address
5. Place order with Cash payment
6. View order in "My Orders"

---

## 📱 Test Payment (Optional)

### Razorpay Setup (for production)
1. Get your Razorpay keys from: https://razorpay.com
2. Update in `backend/.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_live_xxxxx
   RAZORPAY_KEY_SECRET=xxxxxx
   ```
3. During checkout, select "Card / UPI (Razorpay)"
4. Use Razorpay test card for testing

**Test Card:** 4111 1111 1111 1111  
**Expiry:** Any future date  
**CVV:** Any 3 digits

---

## 🆘 Common Issues & Fixes

### Issue: "Cannot find module 'mysql2'"
```bash
# Solution: Install dependencies again
cd backend
npm install mysql2
npm start
```

### Issue: "ECONNREFUSED - Database connection failed"
```
Solution:
1. Check MySQL is running
2. Verify username/password in .env
3. Verify database name: am2pm_fooddelivery
```

### Issue: "Port 5000 already in use"
```bash
# Solution: Use different port or kill process
# In .env file, change:
PORT=5001

# Or kill the process on port 5000:
lsof -ti:5000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :5000   # Windows
```

### Issue: CORS error in browser console
```
Solution:
1. Make sure backend is running on http://localhost:5000
2. Check FRONTEND_URL in .env matches your frontend URL
3. Clear browser cache and hard refresh (Ctrl+Shift+R)
```

---

## 📁 Important Files Location

| File | Purpose |
|------|---------|
| `backend/.env` | Configuration file |
| `database/schema.sql` | Database schema |
| `backend/server.js` | Main server entry |
| `frontend/login.html` | Smart login page |
| `frontend/index.html` | Customer homepage |
| `frontend/admin-dashboard.html` | Admin dashboard |

---

## 🔑 API Test Examples

### Test Login API
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "niluextra",
    "username": "niluextra",
    "password": "Nilay@2005"
  }'
```

### Test Menu API
```bash
curl http://localhost:5000/api/menu?category=Veg
```

### Test Health Check
```bash
curl http://localhost:5000/api/health
```

---

## 📊 Database Info

- **Host:** localhost (or 127.0.0.1)
- **Port:** 3306
- **Username:** root
- **Database:** am2pm_fooddelivery
- **Tables:** 10 (users, admins, menu_items, orders, etc.)

**Access Database:**
```bash
mysql -u root -p
USE am2pm_fooddelivery;
SHOW TABLES;
```

---

## 🎯 Project Architecture

```
Request Flow:
Browser → Frontend HTML/JS → API Calls → Backend Express → Database MySQL

Smart Login:
1. Enter credentials in login.html
2. POST to /api/auth/login
3. Backend checks: admins table OR users table
4. Detects role and returns token
5. Frontend redirects to appropriate page (admin/customer)

Data Flow:
Customer browsing → GET /api/menu → Display items
Add to cart → Create order → POST /api/orders
Checkout → Initialize payment → Razorpay or COD
Payment success → Order confirmed → Update status
```

---

## 🚨 Security Notes

- ✅ Passwords are hashed with bcrypt
- ✅ JWT tokens expire after 7 days
- ✅ Admin pages check role before showing
- ✅ All API calls require authentication
- ✅ SQL injection prevention with parameterized queries
- ⚠️ Change JWT_SECRET and BCRYPT_ROUNDS in production

---

## 📱 Frontend URLs

| Page | URL |
|------|-----|
| Login | `/login.html` |
| Customer Home | `/index.html` |
| Admin Dashboard | `/admin-dashboard.html` |

## 🔗 API Base URLs

| Environment | URL |
|-------------|-----|
| Development | `http://localhost:5000/api` |
| Production | `https://yourdomain.com/api` |

---

## 💡 Pro Tips

1. **Use Demo Accounts:** Click "Demo Admin" or "Demo Customer" buttons on login page
2. **Check Console:** Open browser DevTools (F12) to see API calls and errors
3. **Test with cURL:** Use cURL commands to test API endpoints directly
4. **Enable Notifications:** Set up email in `.env` for order notifications
5. **Monitor Logs:** Check terminal output for request logs and errors

---

## 🎓 Learning Path

1. **Day 1:** Setup database, run backend, test login
2. **Day 2:** Understand database schema, modify menu items
3. **Day 3:** Create customer account, place order, check order status
4. **Day 4:** Test admin dashboard, view analytics
5. **Day 5:** Integrate Razorpay, test payment flow
6. **Day 6:** Customize styling, add your branding
7. **Day 7:** Deploy to production!

---

## 📞 Need Help?

- **Check Logs:** Look at terminal output for error messages
- **Browser Console:** Press F12 and check for JavaScript errors
- **Database Query:** Login to MySQL and check data manually
- **API Test:** Use Postman or cURL to test endpoints
- **GitHub Issues:** Open issues on project repository

---

## ✅ Checklist

Before going production:

- [ ] Database backup system setup
- [ ] Update JWT_SECRET in .env
- [ ] Add Razorpay production keys
- [ ] Enable HTTPS
- [ ] Setup email notifications
- [ ] Configure firewall rules
- [ ] Load testing completed
- [ ] Security audit done
- [ ] User documentation ready
- [ ] Support team trained

---

**Ready to Launch? Let's go! 🚀**

For detailed documentation, see README.md

Version: 1.0.0  
Last Updated: March 2026
