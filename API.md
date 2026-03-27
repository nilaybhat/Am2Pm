# 📚 Am2Pm API Documentation

Base URL: `http://localhost:5000/api`

---

## 🔒 Authentication

### Login (Smart Login - Detects Admin/Customer)

**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "niluextra",
  "username": "niluextra",
  "password": "Nilay@2005"
}
```

**Response (Admin):**
```json
{
  "success": true,
  "message": "Admin login successful!",
  "data": {
    "id": 1,
    "name": "Nilay Bhattacharya",
    "email": "nilaybhattacharya388@gmail.com",
    "username": "niluextra",
    "role": "super_admin",
    "type": "admin"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (Customer):**
```json
{
  "success": true,
  "message": "Customer login successful!",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "type": "user"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

### Register (Customer Only)

**POST** `/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "Password@123",
  "address": "123 Street Name",
  "city": "Mumbai",
  "postal_code": "400001"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 2,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

### Refresh Token

**POST** `/auth/refresh-token`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

## 🍽️ Menu

### Get All Menu Items

**GET** `/menu`

**Query Parameters:**
- `category` (optional): Filter by category
- `available_only` (optional): true/false

**Example:** `GET /menu?category=Veg&available_only=true`

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": 1,
      "name": "Butter Chicken",
      "description": "Tender chicken in rich butter sauce",
      "category": "Non-Veg",
      "price": 280.00,
      "image_url": null,
      "is_available": true,
      "created_at": "2024-03-20T10:00:00Z"
    }
  ]
}
```

---

### Get Single Menu Item

**GET** `/menu/:id`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Butter Chicken",
    "category": "Non-Veg",
    "price": 280.00
  }
}
```

---

### Get Categories

**GET** `/menu/categories`

**Response:**
```json
{
  "success": true,
  "data": ["Veg", "Non-Veg", "Beverages", "Dessert"]
}
```

---

### Add Menu Item (Admin Only)

**POST** `/menu`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "New Dish",
  "description": "Delicious dish",
  "category": "Veg",
  "price": 250.00,
  "image_url": "https://..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu item added successfully",
  "data": {
    "id": 11,
    "name": "New Dish",
    "category": "Veg",
    "price": 250.00
  }
}
```

---

### Update Menu Item (Admin Only)

**PUT** `/menu/:id`

**Headers:** `Authorization: Bearer <token>`

**Request Body:** (send only fields to update)
```json
{
  "price": 300.00,
  "is_available": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu item updated successfully"
}
```

---

### Delete Menu Item (Admin Only)

**DELETE** `/menu/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Menu item deleted successfully"
}
```

---

## 📦 Orders

### Create Order

**POST** `/orders`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "items": [
    {
      "menu_item_id": 1,
      "quantity": 2
    },
    {
      "menu_item_id": 3,
      "quantity": 1
    }
  ],
  "delivery_address": "123 Main Street, Apt 4B, Mumbai",
  "special_instructions": "No onions please",
  "order_type": "online"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "order_id": 1,
    "order_number": "ORD202524001",
    "total_amount": 560.00,
    "tax_amount": 28.00,
    "delivery_charges": 40.00,
    "final_total": 628.00,
    "status": "pending",
    "items": [
      {
        "menu_item_id": 1,
        "quantity": 2,
        "unit_price": 280.00,
        "subtotal": 560.00
      }
    ]
  }
}
```

---

### Get User Orders

**GET** `/orders/my-orders`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by status
- `limit` (optional): Max results (default: 10)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": 1,
      "user_id": 5,
      "order_number": "ORD202524001",
      "total_amount": 560.00,
      "status": "delivered",
      "order_type": "online",
      "created_at": "2024-03-20T10:00:00Z",
      "items": [
        {
          "id": 1,
          "quantity": 2,
          "unit_price": 280.00,
          "subtotal": 560.00,
          "name": "Butter Chicken",
          "category": "Non-Veg"
        }
      ]
    }
  ]
}
```

---

### Get Order Details

**GET** `/orders/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "order_number": "ORD202524001",
    "total_amount": 560.00,
    "tax_amount": 28.00,
    "delivery_charges": 40.00,
    "status": "delivered",
    "items": [...],
    "payment": {
      "id": 1,
      "status": "completed",
      "payment_method": "razorpay"
    }
  }
}
```

---

### Cancel Order

**POST** `/orders/:id/cancel`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Order cancelled successfully"
}
```

---

### Get All Orders (Admin Only)

**GET** `/orders`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status`: Filter by status
- `order_type`: Filter by 'online' or 'offline'
- `start_date`: YYYY-MM-DD
- `end_date`: YYYY-MM-DD
- `limit`: Max results
- `offset`: Pagination

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [...]
}
```

---

### Update Order Status (Admin Only)

**PUT** `/orders/:id/status`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "delivered"
}
```

**Valid Statuses:**
- pending
- confirmed
- preparing
- ready
- out_for_delivery
- delivered
- cancelled

---

## 💳 Payments

### Create Payment Order

**POST** `/payments/create-order`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "order_id": 1,
  "payment_method": "razorpay"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment order created",
  "data": {
    "razorpay_order_id": "order_123456789",
    "amount": 62800,
    "currency": "INR",
    "key_id": "rzp_live_xxxxx"
  }
}
```

---

### Verify Payment

**POST** `/payments/verify`

**Request Body:**
```json
{
  "razorpay_order_id": "order_123456789",
  "razorpay_payment_id": "pay_123456789",
  "razorpay_signature": "xxxxx"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment verified successfully"
}
```

---

### Get Payment Details

**GET** `/payments/:order_id`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "order_id": 1,
    "amount": 628.00,
    "payment_method": "razorpay",
    "status": "completed",
    "razorpay_payment_id": "pay_123456789",
    "created_at": "2024-03-20T10:00:00Z"
  }
}
```

---

## 📊 Admin - Analytics

### Get Dashboard Analytics

**GET** `/admin/dashboard`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `start_date` (optional): YYYY-MM-DD
- `end_date` (optional): YYYY-MM-DD

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_orders": 15,
      "completed_orders": 12,
      "cancelled_orders": 1,
      "total_revenue": 8500.00,
      "total_expenses": 2000.00,
      "profit": 6500.00
    },
    "daily_stats": [...],
    "top_items": [...],
    "payroll": {...},
    "pending_payments": {...}
  }
}
```

---

### Get Income Report

**GET** `/admin/reports/income`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `start_date` (optional): YYYY-MM-DD
- `end_date` (optional): YYYY-MM-DD
- `group_by` (optional): 'day' (default), 'week', or 'month'

---

### Get Expense Report

**GET** `/admin/reports/expenses`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `start_date` (optional): YYYY-MM-DD
- `end_date` (optional): YYYY-MM-DD

---

### Get Payroll Report

**GET** `/admin/reports/payroll`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_employees": 5,
      "active_employees": 4,
      "monthly_payroll": 50000.00,
      "annual_payroll": 600000.00,
      "average_salary": 10000.00
    },
    "employees": [...]
  }
}
```

---

### Get Debt Report

**GET** `/admin/reports/debts`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by status

---

### Add Expense

**POST** `/admin/expenses`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "amount": 500.00,
  "type": "Supplies",
  "description": "Kitchen supplies",
  "date": "2024-03-20"
}
```

---

## ✔️ Health Check

**GET** `/health`

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-03-20T10:00:00Z"
}
```

---

## 🔑 Authentication Headers

All protected endpoints require:

```
Authorization: Bearer <accessToken>
```

Example:
```bash
curl -X GET http://localhost:5000/api/orders/my-orders \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

## ❌ Error Codes

| Code | Status | Meaning |
|------|--------|---------|
| 200 | OK | Request successful |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate/conflict error |
| 500 | Server Error | Internal server error |

---

## 📝 Request Format

All POST/PUT requests must include header:
```
Content-Type: application/json
```

---

## 💡 Example cURL Requests

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"niluextra","password":"Nilay@2005"}'
```

### Get Menu
```bash
curl http://localhost:5000/api/menu
```

### Create Order
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items":[{"menu_item_id":1,"quantity":2}],
    "delivery_address":"123 Street",
    "order_type":"online"
  }'
```

---

**Version:** 1.0.0  
**Last Updated:** March 2026
