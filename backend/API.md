# Sunshine Backend API Documentation

**Base URL**: `http://10.10.10.68:3008`

---

## 📋 Table of Contents

- [Authentication](#authentication)
- [Accounts](#accounts)
- [Menus & Permissions](#menus--permissions)
- [Motorcycles](#motorcycles)
- [Premiums](#premiums)
- [Products](#products)
- [Sales](#sales)
- [Stock Management](#stock-management)
- [Health Check](#health-check)

---

## 🔐 Authentication

### Login
```http
POST http://10.10.10.68:3008/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "username": "admin",
    "issued_at": "2026-04-15T10:00:00Z",
    "expires_at": "2026-04-16T10:00:00Z"
  }
}
```

### Logout
```http
POST http://10.10.10.68:3008/auth/logout
Authorization: Bearer {token}
```

### Get Current User
```http
GET http://10.10.10.68:3008/me
Authorization: Bearer {token}
```

---

## 👥 Accounts

### Get All Accounts
```http
GET http://10.10.10.68:3008/accounts
Authorization: Bearer {token}
```

### Get Account By ID
```http
GET http://10.10.10.68:3008/accounts/{id}
Authorization: Bearer {token}
```

---

## 📋 Menus & Permissions

### Get My Menus
```http
GET http://10.10.10.68:3008/menus/me
Authorization: Bearer {token}
```

### Get All Menus (Admin)
```http
GET http://10.10.10.68:3008/menus
Authorization: Bearer {token}
```

### Get Menu By ID
```http
GET http://10.10.10.68:3008/menus/{id}
Authorization: Bearer {token}
```

### Create Menu
```http
POST http://10.10.10.68:3008/menus
Authorization: Bearer {token}
Content-Type: application/json

{
  "menu_name": "Stock Management",
  "menu_path": "/stock",
  "parent_id": 0,
  "sequence": 5
}
```

### Update Menu
```http
PUT http://10.10.10.68:3008/menus/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "menu_name": "Stock Management",
  "menu_path": "/stock",
  "sequence": 5
}
```

### Delete Menu
```http
DELETE http://10.10.10.68:3008/menus/{id}
Authorization: Bearer {token}
```

### Get User Permissions
```http
GET http://10.10.10.68:3008/permissions/users/{username}
Authorization: Bearer {token}
```

### Update User Permissions
```http
POST http://10.10.10.68:3008/permissions/users/{username}/permissions
Authorization: Bearer {token}
Content-Type: application/json

{
  "menu_ids": [1, 2, 3, 5]
}
```

---

## 🏍️ Motorcycles

### Get All Motorcycles
```http
GET http://10.10.10.68:3008/motorcycles
Authorization: Bearer {token}
```

### Get Motorcycle By ID
```http
GET http://10.10.10.68:3008/motorcycles/{id}
Authorization: Bearer {token}
```

### Create Motorcycle
```http
POST http://10.10.10.68:3008/motorcycles
Authorization: Bearer {token}
Content-Type: application/json

{
  "brand_id": 1,
  "model_id": 10,
  "type_id": 2,
  "grade_id": 3,
  "color_id": 5,
  "year": 2024,
  "price": 85000.00,
  "engine_size": "125cc",
  "status": "available"
}
```

### Update Motorcycle
```http
PUT http://10.10.10.68:3008/motorcycles/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "price": 89000.00,
  "status": "sold"
}
```

### Delete Motorcycle
```http
DELETE http://10.10.10.68:3008/motorcycles/{id}
Authorization: Bearer {token}
```

### Motorcycle Brands
```http
# Get All Brands
GET http://10.10.10.68:3008/motorcycles/brands
Authorization: Bearer {token}

# Get Brand By ID
GET http://10.10.10.68:3008/motorcycles/brands/{id}
Authorization: Bearer {token}

# Create Brand
POST http://10.10.10.68:3008/motorcycles/brands
Authorization: Bearer {token}
Content-Type: application/json

{
  "brand_name": "Honda"
}

# Update Brand
PUT http://10.10.10.68:3008/motorcycles/brands/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "brand_name": "Honda Motorcycle"
}

# Delete Brand
DELETE http://10.10.10.68:3008/motorcycles/brands/{id}
Authorization: Bearer {token}
```

### Motorcycle Types
```http
# Get All Types
GET http://10.10.10.68:3008/motorcycles/types
Authorization: Bearer {token}

# Get Type By ID
GET http://10.10.10.68:3008/motorcycles/types/{id}
Authorization: Bearer {token}

# Create Type
POST http://10.10.10.68:3008/motorcycles/types
Authorization: Bearer {token}
Content-Type: application/json

{
  "type_name": "Sport"
}

# Update Type
PUT http://10.10.10.68:3008/motorcycles/types/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "type_name": "Sport Bike"
}

# Delete Type
DELETE http://10.10.10.68:3008/motorcycles/types/{id}
Authorization: Bearer {token}
```

### Motorcycle Grades
```http
# Get All Grades
GET http://10.10.10.68:3008/motorcycles/grades
Authorization: Bearer {token}

# Get Grade By ID
GET http://10.10.10.68:3008/motorcycles/grades/{id}
Authorization: Bearer {token}

# Create Grade
POST http://10.10.10.68:3008/motorcycles/grades
Authorization: Bearer {token}
Content-Type: application/json

{
  "grade_name": "Standard"
}

# Update Grade
PUT http://10.10.10.68:3008/motorcycles/grades/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "grade_name": "Premium"
}

# Delete Grade
DELETE http://10.10.10.68:3008/motorcycles/grades/{id}
Authorization: Bearer {token}
```

### Motorcycle Colors
```http
# Get All Colors
GET http://10.10.10.68:3008/motorcycles/colers
Authorization: Bearer {token}

# Get Color By ID
GET http://10.10.10.68:3008/motorcycles/colers/{id}
Authorization: Bearer {token}

# Create Color
POST http://10.10.10.68:3008/motorcycles/colers
Authorization: Bearer {token}
Content-Type: application/json

{
  "coler_name": "Red"
}

# Update Color
PUT http://10.10.10.68:3008/motorcycles/colers/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "coler_name": "Metallic Red"
}

# Delete Color
DELETE http://10.10.10.68:3008/motorcycles/colers/{id}
Authorization: Bearer {token}
```

### Motorcycle Models
```http
# Get All Models
GET http://10.10.10.68:3008/motorcycles/models
Authorization: Bearer {token}

# Get Model By ID
GET http://10.10.10.68:3008/motorcycles/models/{id}
Authorization: Bearer {token}

# Create Model
POST http://10.10.10.68:3008/motorcycles/models
Authorization: Bearer {token}
Content-Type: application/json

{
  "model_name": "Wave 125i",
  "brand_id": 1
}

# Update Model
PUT http://10.10.10.68:3008/motorcycles/models/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "model_name": "Wave 125i 2024"
}

# Delete Model
DELETE http://10.10.10.68:3008/motorcycles/models/{id}
Authorization: Bearer {token}
```

---

## 💰 Premiums

### Get All Premiums
```http
GET http://10.10.10.68:3008/premiums
Authorization: Bearer {token}
```

### Get Premium By ID
```http
GET http://10.10.10.68:3008/premiums/{id}
Authorization: Bearer {token}
```

### Create Premium
```http
POST http://10.10.10.68:3008/premiums
Authorization: Bearer {token}
Content-Type: application/json

{
  "premium_name": "Insurance Premium Type 1",
  "price": 5000.00
}
```

### Update Premium
```http
PUT http://10.10.10.68:3008/premiums/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "premium_name": "Insurance Premium Type 1+",
  "price": 5500.00
}
```

### Delete Premium
```http
DELETE http://10.10.10.68:3008/premiums/{id}
Authorization: Bearer {token}
```

---

## 📦 Products

### Get All Product Types
```http
GET http://10.10.10.68:3008/products/types
Authorization: Bearer {token}
```

### Get Product Type By ID
```http
GET http://10.10.10.68:3008/products/types/{id}
Authorization: Bearer {token}
```

### Create Product Type
```http
POST http://10.10.10.68:3008/products/types
Authorization: Bearer {token}
Content-Type: application/json

{
  "type_name": "Accessories",
  "description": "Motorcycle accessories"
}
```

### Update Product Type
```http
PUT http://10.10.10.68:3008/products/types/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "type_name": "Premium Accessories",
  "description": "High-end motorcycle accessories"
}
```

### Delete Product Type
```http
DELETE http://10.10.10.68:3008/products/types/{id}
Authorization: Bearer {token}
```

---

## 💵 Sales

### Get All Sales
```http
GET http://10.10.10.68:3008/sales
Authorization: Bearer {token}
```

### Get Sale By ID
```http
GET http://10.10.10.68:3008/sales/{id}
Authorization: Bearer {token}
```

### Create Sale
```http
POST http://10.10.10.68:3008/sales
Authorization: Bearer {token}
Content-Type: application/json

{
  "motorcycle_id": 15,
  "customer_name": "สมชาย ใจดี",
  "customer_phone": "081-234-5678",
  "sale_price": 89000.00,
  "sale_date": "2026-04-15T14:30:00Z",
  "payment_method": "cash",
  "notes": "ลูกค้าประจำ"
}
```

### Update Sale
```http
PUT http://10.10.10.68:3008/sales/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "sale_price": 87000.00,
  "payment_method": "installment",
  "notes": "ผ่อนชำระ 36 งวด"
}
```

### Delete Sale
```http
DELETE http://10.10.10.68:3008/sales/{id}
Authorization: Bearer {token}
```

---

## 📦 Stock Management

### Branches

```http
# Get All Branches
GET http://10.10.10.68:3008/stock/branches
Authorization: Bearer {token}

# Get Branch By ID
GET http://10.10.10.68:3008/stock/branches/{id}
Authorization: Bearer {token}

# Create Branch
POST http://10.10.10.68:3008/stock/branches
Authorization: Bearer {token}
Content-Type: application/json

{
  "branch_name": "สาขาเชียงใหม่",
  "address": "123 ถนนห้วยแก้ว",
  "phone": "053-123456"
}

# Update Branch
PUT http://10.10.10.68:3008/stock/branches/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "branch_name": "สาขาเชียงใหม่ (Central)",
  "phone": "053-123457"
}

# Delete Branch
DELETE http://10.10.10.68:3008/stock/branches/{id}
Authorization: Bearer {token}
```

### Warehouses

```http
# Get All Warehouses
GET http://10.10.10.68:3008/stock/warehouses
Authorization: Bearer {token}

# Get Warehouse By ID
GET http://10.10.10.68:3008/stock/warehouses/{id}
Authorization: Bearer {token}

# Create Warehouse
POST http://10.10.10.68:3008/stock/warehouses
Authorization: Bearer {token}
Content-Type: application/json

{
  "warehouse_name": "คลังสินค้าหลัก",
  "location": "นิคมอุตสาหกรรม",
  "capacity": 1000
}

# Update Warehouse
PUT http://10.10.10.68:3008/stock/warehouses/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "capacity": 1500,
  "location": "นิคมอุตสาหกรรมลำลูกกา"
}

# Delete Warehouse
DELETE http://10.10.10.68:3008/stock/warehouses/{id}
Authorization: Bearer {token}
```

### Stock Items

```http
# Get All Stock Items
GET http://10.10.10.68:3008/stock/items
Authorization: Bearer {token}

# Get Stock Item By ID
GET http://10.10.10.68:3008/stock/items/{id}
Authorization: Bearer {token}

# Create Stock Item
POST http://10.10.10.68:3008/stock/items
Authorization: Bearer {token}
Content-Type: application/json

{
  "motorcycle_id": 15,
  "warehouse_id": 1,
  "quantity": 10,
  "status": "available"
}

# Update Stock Item
PUT http://10.10.10.68:3008/stock/items/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "quantity": 8,
  "status": "reserved"
}

# Delete Stock Item
DELETE http://10.10.10.68:3008/stock/items/{id}
Authorization: Bearer {token}
```

---

## 🏥 Health Check

### API Health
```http
GET http://10.10.10.68:3008/health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-04-15T10:00:00Z"
}
```

### Prometheus Metrics
```http
GET http://10.10.10.68:3008/metrics
```

---

## 📝 Postman Collection

### Import to Postman

1. สร้าง Environment ใหม่ใน Postman:
   - Variable: `base_url` = `http://10.10.10.68:3008`
   - Variable: `token` = `<your-jwt-token>`

2. ใช้งาน:
   ```
   {{base_url}}/auth/login
   {{base_url}}/motorcycles
   Authorization: Bearer {{token}}
   ```

### Quick Setup Script (Postman Pre-request)

```javascript
// Auto-login และเก็บ token (ใส่ใน Collection Pre-request)
if (!pm.environment.get("token")) {
    pm.sendRequest({
        url: pm.environment.get("base_url") + "/auth/login",
        method: "POST",
        header: "Content-Type: application/json",
        body: {
            mode: "raw",
            raw: JSON.stringify({
                username: "admin",
                password: "password123"
            })
        }
    }, function (err, res) {
        if (!err) {
            const token = res.json().token;
            pm.environment.set("token", token);
            console.log("Token saved:", token);
        }
    });
}
```

---

## 🔒 Authorization Header

ทุก endpoint ที่ต้อง authentication จะต้องส่ง header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📊 Response Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request สำเร็จ |
| 201 | Created - สร้างข้อมูลสำเร็จ |
| 400 | Bad Request - ข้อมูลไม่ถูกต้อง |
| 401 | Unauthorized - ไม่มี token หรือ token หมดอายุ |
| 403 | Forbidden - ไม่มีสิทธิ์เข้าถึง |
| 404 | Not Found - ไม่พบข้อมูล |
| 500 | Internal Server Error - เกิดข้อผิดพลาดของ server |

---

## 🛠️ Common Error Response

```json
{
  "error": "Invalid credentials",
  "message": "Username or password is incorrect"
}
```

---

## 📞 Support

- **Backend Repository**: [GitLab Sunshine Backend]
- **API Version**: 1.0
- **Server IP**: 10.10.10.68:3008
