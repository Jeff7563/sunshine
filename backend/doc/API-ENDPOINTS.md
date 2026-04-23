# API Endpoints Documentation

Complete reference for all API endpoints in Sunshine Backend.

## Base URL

```
Development: http://localhost:3008
Production:  http://10.10.10.68:3008
```

## Authentication

All protected endpoints require JWT token in header:

```
Authorization: Bearer {token}
```

---

## Table of Contents

1. [System](#system)
2. [Authentication](#authentication-1)
3. [Account Management](#account-management)
4. [Menu & Permissions](#menu--permissions)
5. [Motorcycles](#motorcycles)
6. [Motorcycles Master Data](#motorcycles-master-data)
7. [Premiums](#premiums)
8. [Products](#products)
9. [Sales](#sales)
10. [Stock Management](#stock-management)

---

## System

### Health Check

```http
GET /health
```

**Description:** Check if backend is running

**Authentication:** Not required

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-04-23T10:30:00Z"
}
```

---

## Authentication

### Login

```http
POST /auth/login
```

**Description:** Authenticate user and get JWT token

**Authentication:** Not required

**Request Body:**
```json
{
  "AccUser": "67165",
  "AccPass": "19061",
  "rememberMe": false
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "account": {
    "id": 1,
    "username": "67165",
    "first_name": "ทดสอบ",
    "last_name": "ระบบ",
    "status": "1",
    "duty": "Developer",
    "tel": "0801234567",
    "email": "test@example.com",
    "group_com_id": 1,
    "branch_id": 1,
    "position_id": 1,
    "dep_id": 1,
    "role": "admin"
  },
  "menus": [
    {
      "id": 1,
      "code": "motorcycles",
      "name": "จัดการมอเตอร์ไซค์",
      "path": "/motorcycles",
      "icon": "motorcycle",
      "permissions": {
        "can_view": true,
        "can_create": true,
        "can_update": true,
        "can_delete": true,
        "can_export": false,
        "can_print": false,
        "can_approve": false
      }
    }
  ]
}
```

**Response (401 Unauthorized):**
```json
{
  "error": "invalid credentials"
}
```

**Token Expiry:**
- Default: 24 hours
- Remember Me: 30 days

**Redis Keys Created:**
```
jwt:session:{token} = "{username}"  (TTL: expiry time)
```

---

### Refresh Token

```http
POST /auth/refresh
```

**Description:** Get new token before current expires

**Authentication:** Required

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "account": { /* same as login */ }
}
```

**Process:**
1. Validate old token
2. Generate new token (same claims, new expiry)
3. Delete old session from Redis
4. Store new session in Redis

---

### Logout

```http
POST /auth/logout
```

**Description:** Revoke current token

**Authentication:** Required

**Response (200 OK):**
```json
{
  "message": "logged out"
}
```

**Process:**
1. Add token to blacklist: `jwt:revoked:{token} = 1`
2. Delete session: `DEL jwt:session:{token}`
3. Token cannot be used anymore

---

### Get Current User

```http
GET /me
```

**Description:** Get current authenticated user info

**Authentication:** Required

**Response (200 OK):**
```json
{
  "id": 1,
  "username": "67165",
  "first_name": "ทดสอบ",
  "last_name": "ระบบ",
  "status": "1",
  "duty": "Developer",
  "tel": "0801234567",
  "email": "test@example.com",
  "group_com_id": 1,
  "branch_id": 1,
  "position_id": 1,
  "dep_id": 1,
  "role": "admin"
}
```

---

### Get Session Info

```http
GET /auth/session
```

**Description:** Get current session information

**Authentication:** Required

**Response (200 OK):**
```json
{
  "user_id": 1,
  "username": "67165",
  "role": "admin",
  "issued_at": "2026-04-23T10:00:00Z",
  "expires_at": "2026-04-24T10:00:00Z",
  "is_active": true
}
```

---

## Account Management

### List All Accounts

```http
GET /accounts
```

**Description:** Get all user accounts

**Authentication:** Required

**Query Parameters:**
- `page` (optional): Page number, default: 1
- `page_size` (optional): Items per page, default: 10
- `query` (optional): Search term

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "username": "67165",
      "first_name": "ทดสอบ",
      "last_name": "ระบบ",
      "status": "1",
      "duty": "Developer",
      "tel": "0801234567",
      "email": "test@example.com",
      "role": "admin"
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 10,
    "total_items": 50,
    "total_pages": 5
  }
}
```

---

### Get Account by ID

```http
GET /accounts/:id
```

**Description:** Get single account details

**Authentication:** Required

**Path Parameters:**
- `id`: Account ID

**Response (200 OK):**
```json
{
  "id": 1,
  "username": "67165",
  "first_name": "ทดสอบ",
  "last_name": "ระบบ",
  "status": "1",
  "duty": "Developer",
  "tel": "0801234567",
  "email": "test@example.com",
  "group_com_id": 1,
  "branch_id": 1,
  "position_id": 1,
  "dep_id": 1,
  "role": "admin"
}
```

**Response (404 Not Found):**
```json
{
  "error": "account not found"
}
```

---

### Update Account Profile

```http
PUT /accounts/:id/profile
```

**Description:** Update account information

**Authentication:** Required

**Path Parameters:**
- `id`: Account ID

**Request Body:**
```json
{
  "first_name": "ทดสอบใหม่",
  "last_name": "ระบบใหม่",
  "tel": "0809999999",
  "email": "newemail@example.com"
}
```

**Response (200 OK):**
```json
{
  "message": "profile updated successfully",
  "account": {
    "id": 1,
    "username": "67165",
    "first_name": "ทดสอบใหม่",
    "last_name": "ระบบใหม่",
    "tel": "0809999999",
    "email": "newemail@example.com"
  }
}
```

---

### Update Account Role

```http
PUT /accounts/:id/role
```

**Description:** Update account role (Admin only)

**Authentication:** Required (Admin role)

**Permission Required:** `admin` role

**Path Parameters:**
- `id`: Account ID

**Request Body:**
```json
{
  "role": "user"
}
```

**Valid Roles:**
- `admin`
- `user`
- `manager`

**Response (200 OK):**
```json
{
  "message": "role updated successfully",
  "account": {
    "id": 1,
    "username": "67165",
    "role": "user"
  }
}
```

**Response (403 Forbidden):**
```json
{
  "error": "admin access required"
}
```

---

## Menu & Permissions

### Get User Menus

```http
GET /menus/me
```

**Description:** Get menus for current user with permissions

**Authentication:** Required

**Response (200 OK):**
```json
{
  "menus": [
    {
      "id": 1,
      "code": "motorcycles",
      "name": "จัดการมอเตอร์ไซค์",
      "path": "/motorcycles",
      "icon": "motorcycle",
      "parent_id": null,
      "sequence": 1,
      "is_active": true,
      "permissions": {
        "can_view": true,
        "can_create": true,
        "can_update": true,
        "can_delete": false,
        "can_export": false,
        "can_print": false,
        "can_approve": false
      }
    },
    {
      "id": 2,
      "code": "premiums",
      "name": "จัดการพรีเมี่ยม",
      "path": "/premiums",
      "icon": "gift",
      "parent_id": null,
      "sequence": 2,
      "is_active": true,
      "permissions": {
        "can_view": true,
        "can_create": false,
        "can_update": false,
        "can_delete": false,
        "can_export": true,
        "can_print": true,
        "can_approve": false
      }
    }
  ]
}
```

---

### Check Menu Access

```http
GET /menus/check/:code
```

**Description:** Check if user can access specific menu

**Authentication:** Required

**Path Parameters:**
- `code`: Menu code (e.g., "motorcycles", "premiums")

**Query Parameters:**
- `action` (optional): Action to check (view, create, update, delete, export, print, approve)

**Response (200 OK) - Has Access:**
```json
{
  "has_access": true,
  "menu": {
    "id": 1,
    "code": "motorcycles",
    "name": "จัดการมอเตอร์ไซค์"
  },
  "permissions": {
    "can_view": true,
    "can_create": true,
    "can_update": true,
    "can_delete": false
  }
}
```

**Response (403 Forbidden) - No Access:**
```json
{
  "error": "access denied to menu: motorcycles"
}
```

---

### Seed Default Menus

```http
POST /menus/seed
```

**Description:** Create default menus in database (Development only)

**Authentication:** Required (Admin)

**Response (200 OK):**
```json
{
  "message": "menus seeded successfully",
  "count": 8
}
```

**Menus Created:**
1. motorcycles - จัดการมอเตอร์ไซค์
2. premiums - จัดการพรีเมี่ยม
3. products - จัดการสินค้า
4. sales - จัดการการขาย
5. stock - จัดการสต็อก
6. reports - รายงาน
7. settings - ตั้งค่าระบบ
8. users - จัดการผู้ใช้

---

### List All Menus (Admin)

```http
GET /permissions/menus
```

**Description:** Get all menus for permission management

**Authentication:** Required (Admin)

**Response (200 OK):**
```json
{
  "menus": [
    {
      "id": 1,
      "code": "motorcycles",
      "name": "จัดการมอเตอร์ไซค์",
      "path": "/motorcycles",
      "icon": "motorcycle",
      "parent_id": null,
      "sequence": 1,
      "is_active": true,
      "created_at": "2026-01-01T00:00:00Z"
    }
  ]
}
```

---

### Create Menu (Admin)

```http
POST /permissions/menus
```

**Description:** Create new menu

**Authentication:** Required (Admin)

**Request Body:**
```json
{
  "code": "inventory",
  "name": "จัดการคลังสินค้า",
  "path": "/inventory",
  "icon": "warehouse",
  "parent_id": null,
  "sequence": 10,
  "is_active": true
}
```

**Response (201 Created):**
```json
{
  "message": "menu created successfully",
  "menu": {
    "id": 9,
    "code": "inventory",
    "name": "จัดการคลังสินค้า",
    "path": "/inventory",
    "icon": "warehouse",
    "sequence": 10,
    "is_active": true
  }
}
```

---

### Update Menu (Admin)

```http
PUT /permissions/menus/:id
```

**Description:** Update existing menu

**Authentication:** Required (Admin)

**Path Parameters:**
- `id`: Menu ID

**Request Body:**
```json
{
  "name": "จัดการคลังสินค้า (ใหม่)",
  "path": "/inventory/new",
  "sequence": 11,
  "is_active": false
}
```

**Response (200 OK):**
```json
{
  "message": "menu updated successfully",
  "menu": {
    "id": 9,
    "code": "inventory",
    "name": "จัดการคลังสินค้า (ใหม่)",
    "path": "/inventory/new",
    "sequence": 11,
    "is_active": false
  }
}
```

---

### Delete Menu (Admin)

```http
DELETE /permissions/menus/:id
```

**Description:** Delete menu

**Authentication:** Required (Admin)

**Path Parameters:**
- `id`: Menu ID

**Response (200 OK):**
```json
{
  "message": "menu deleted successfully"
}
```

**Note:** Deleting menu also deletes all user permissions for that menu

---

### List Account Permissions (Admin)

```http
GET /permissions/accounts
```

**Description:** Get all accounts with their menu permissions

**Authentication:** Required (Admin)

**Query Parameters:**
- `username` (optional): Filter by username

**Response (200 OK):**
```json
{
  "accounts": [
    {
      "username": "67165",
      "first_name": "ทดสอบ",
      "last_name": "ระบบ",
      "menus": [
        {
          "menu_id": 1,
          "menu_code": "motorcycles",
          "menu_name": "จัดการมอเตอร์ไซค์",
          "can_view": true,
          "can_create": true,
          "can_update": true,
          "can_delete": false,
          "can_export": false,
          "can_print": false,
          "can_approve": false
        }
      ]
    }
  ]
}
```

---

### Set Account Permissions (Admin)

```http
POST /permissions/accounts/permissions
```

**Description:** Grant or revoke menu permissions for a user

**Authentication:** Required (Admin)

**Request Body:**
```json
{
  "username": "67165",
  "menu_id": 1,
  "permissions": {
    "can_view": true,
    "can_create": true,
    "can_update": true,
    "can_delete": true,
    "can_export": false,
    "can_print": false,
    "can_approve": false
  }
}
```

**Response (200 OK):**
```json
{
  "message": "permissions updated successfully",
  "account": "67165",
  "menu_id": 1,
  "permissions": {
    "can_view": true,
    "can_create": true,
    "can_update": true,
    "can_delete": true,
    "can_export": false,
    "can_print": false,
    "can_approve": false
  }
}
```

---

## Motorcycles

### List All Motorcycles

```http
GET /motorcycles
```

**Description:** Get all motorcycles with pagination

**Authentication:** Required

**Permission Required:** `motorcycles.view`

**Query Parameters:**
- `page` (optional): Page number, default: 1
- `page_size` (optional): Items per page, default: 10
- `query` (optional): Search by license plate or chassis number
- `brand_id` (optional): Filter by brand
- `model_id` (optional): Filter by model
- `type_id` (optional): Filter by type

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "license_plate": "กข-1234",
      "chassis_number": "ABC123456789",
      "engine_number": "ENG123456",
      "year": 2023,
      "color": "แดง",
      "price": 45000.00,
      "status": "available",
      "brand": {
        "id": 1,
        "name": "Honda"
      },
      "model": {
        "id": 1,
        "name": "Wave 125i"
      },
      "type": {
        "id": 1,
        "name": "รถจักรยานยนต์"
      },
      "created_at": "2026-01-15T10:00:00Z",
      "updated_at": "2026-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 10,
    "total_items": 150,
    "total_pages": 15
  }
}
```

---

### Get Motorcycle by ID

```http
GET /motorcycles/:id
```

**Description:** Get single motorcycle details

**Authentication:** Required

**Permission Required:** `motorcycles.view`

**Path Parameters:**
- `id`: Motorcycle ID

**Response (200 OK):**
```json
{
  "id": 1,
  "license_plate": "กข-1234",
  "chassis_number": "ABC123456789",
  "engine_number": "ENG123456",
  "year": 2023,
  "color": "แดง",
  "price": 45000.00,
  "status": "available",
  "brand_id": 1,
  "model_id": 1,
  "type_id": 1,
  "grade_id": 1,
  "coler_id": 1,
  "brand": {
    "id": 1,
    "name": "Honda",
    "code": "HONDA"
  },
  "model": {
    "id": 1,
    "name": "Wave 125i",
    "code": "WAVE125I"
  },
  "type": {
    "id": 1,
    "name": "รถจักรยานยนต์"
  },
  "grade": {
    "id": 1,
    "name": "มาตรฐาน"
  },
  "created_at": "2026-01-15T10:00:00Z",
  "updated_at": "2026-01-15T10:00:00Z"
}
```

**Response (404 Not Found):**
```json
{
  "error": "motorcycle not found"
}
```

---

### Create Motorcycle

```http
POST /motorcycles
```

**Description:** Create new motorcycle

**Authentication:** Required

**Permission Required:** `motorcycles.create`

**Request Body:**
```json
{
  "license_plate": "กข-5678",
  "chassis_number": "XYZ987654321",
  "engine_number": "ENG654321",
  "year": 2024,
  "color": "ดำ",
  "price": 52000.00,
  "status": "available",
  "brand_id": 1,
  "model_id": 2,
  "type_id": 1,
  "grade_id": 1,
  "coler_id": 2
}
```

**Validation:**
- `license_plate`: Required, unique
- `chassis_number`: Required, unique
- `engine_number`: Required
- `year`: Required, between 1900-2100
- `price`: Required, > 0
- `brand_id`: Required, must exist
- `model_id`: Required, must exist
- `type_id`: Required, must exist

**Response (201 Created):**
```json
{
  "message": "motorcycle created successfully",
  "motorcycle": {
    "id": 2,
    "license_plate": "กข-5678",
    "chassis_number": "XYZ987654321",
    "price": 52000.00
  }
}
```

**Response (400 Bad Request):**
```json
{
  "error": "license plate already exists"
}
```

---

### Update Motorcycle

```http
PUT /motorcycles/:id
```

**Description:** Update existing motorcycle

**Authentication:** Required

**Permission Required:** `motorcycles.update`

**Path Parameters:**
- `id`: Motorcycle ID

**Request Body:**
```json
{
  "price": 48000.00,
  "status": "sold",
  "color": "ดำเงา"
}
```

**Response (200 OK):**
```json
{
  "message": "motorcycle updated successfully",
  "motorcycle": {
    "id": 1,
    "license_plate": "กข-1234",
    "price": 48000.00,
    "status": "sold"
  }
}
```

---

### Delete Motorcycle

```http
DELETE /motorcycles/:id
```

**Description:** Delete motorcycle

**Authentication:** Required

**Permission Required:** `motorcycles.delete`

**Path Parameters:**
- `id`: Motorcycle ID

**Response (200 OK):**
```json
{
  "message": "motorcycle deleted successfully"
}
```

**Response (404 Not Found):**
```json
{
  "error": "motorcycle not found"
}
```

---

## Motorcycles Master Data

### Brands

#### List All Brands

```http
GET /motorcycles/brands
```

**Authentication:** Required

**Permission Required:** `motorcycles.view`

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Honda",
      "code": "HONDA",
      "is_active": true
    },
    {
      "id": 2,
      "name": "Yamaha",
      "code": "YAMAHA",
      "is_active": true
    }
  ]
}
```

#### Create Brand

```http
POST /motorcycles/brands
```

**Authentication:** Required

**Permission Required:** `motorcycles.create`

**Request Body:**
```json
{
  "name": "Kawasaki",
  "code": "KAWASAKI",
  "is_active": true
}
```

**Response (201 Created):**
```json
{
  "message": "brand created successfully",
  "brand": {
    "id": 3,
    "name": "Kawasaki",
    "code": "KAWASAKI"
  }
}
```

#### Update Brand

```http
PUT /motorcycles/brands/:id
```

**Authentication:** Required

**Permission Required:** `motorcycles.update`

**Path Parameters:**
- `id`: Brand ID

**Request Body:**
```json
{
  "name": "Kawasaki Heavy Industries",
  "is_active": false
}
```

**Response (200 OK):**
```json
{
  "message": "brand updated successfully",
  "brand": {
    "id": 3,
    "name": "Kawasaki Heavy Industries",
    "is_active": false
  }
}
```

#### Delete Brand

```http
DELETE /motorcycles/brands/:id
```

**Authentication:** Required

**Permission Required:** `motorcycles.delete`

**Path Parameters:**
- `id`: Brand ID

**Response (200 OK):**
```json
{
  "message": "brand deleted successfully"
}
```

---

### Types

Same pattern as Brands:
- `GET /motorcycles/types` - List all types
- `POST /motorcycles/types` - Create type
- `PUT /motorcycles/types/:id` - Update type
- `DELETE /motorcycles/types/:id` - Delete type

---

### Models

Same pattern as Brands:
- `GET /motorcycles/models` - List all models
- `POST /motorcycles/models` - Create model
- `PUT /motorcycles/models/:id` - Update model
- `DELETE /motorcycles/models/:id` - Delete model

Additional fields:
- `brand_id`: Link to brand

---

### Grades

Same pattern as Brands:
- `GET /motorcycles/grades` - List all grades
- `POST /motorcycles/grades` - Create grade
- `PUT /motorcycles/grades/:id` - Update grade
- `DELETE /motorcycles/grades/:id` - Delete grade

---

### Colors (Colers)

Same pattern as Brands:
- `GET /motorcycles/colers` - List all colors
- `POST /motorcycles/colers` - Create color
- `PUT /motorcycles/colers/:id` - Update color
- `DELETE /motorcycles/colers/:id` - Delete color

---

## Premiums

### List All Premiums

```http
GET /premiums
```

**Description:** Get all premium items

**Authentication:** Required

**Permission Required:** `premiums.view`

**Query Parameters:**
- `page`, `page_size`, `query`

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "หมวก Honda",
      "code": "HELM-001",
      "quantity": 50,
      "unit": "ชิ้น",
      "price": 250.00,
      "status": "available"
    }
  ],
  "pagination": { /* ... */ }
}
```

### Create Premium

```http
POST /premiums
```

**Authentication:** Required

**Permission Required:** `premiums.create`

**Request Body:**
```json
{
  "name": "เสื้อ Yamaha",
  "code": "SHIRT-001",
  "quantity": 100,
  "unit": "ตัว",
  "price": 350.00
}
```

### Update Premium

```http
PUT /premiums/:id
```

### Delete Premium

```http
DELETE /premiums/:id
```

---

## Products

### List Product Types

```http
GET /products/types
```

**Authentication:** Required

**Permission Required:** `products.view`

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "อะไหล่แท้",
      "code": "GENUINE",
      "is_active": true
    },
    {
      "id": 2,
      "name": "อะไหล่เทียบ",
      "code": "AFTERMARKET",
      "is_active": true
    }
  ]
}
```

### Create Product Type

```http
POST /products/types
```

**Authentication:** Required

**Permission Required:** `products.create`

### Update Product Type

```http
PUT /products/types/:id
```

### Delete Product Type

```http
DELETE /products/types/:id
```

---

## Sales

### List All Sales

```http
GET /sales
```

**Description:** Get all sales records

**Authentication:** Required

**Permission Required:** `sales.view`

**Query Parameters:**
- `page`, `page_size`
- `start_date` (optional): Filter by date range
- `end_date` (optional): Filter by date range
- `status` (optional): Filter by status

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "sale_date": "2026-04-23T00:00:00Z",
      "customer_name": "นายทดสอบ ระบบ",
      "customer_phone": "0801234567",
      "motorcycle_id": 1,
      "motorcycle_license": "กข-1234",
      "sale_price": 45000.00,
      "discount": 2000.00,
      "net_price": 43000.00,
      "status": "completed",
      "created_by": "67165",
      "created_at": "2026-04-23T10:00:00Z"
    }
  ],
  "pagination": { /* ... */ }
}
```

### Create Sale

```http
POST /sales
```

**Authentication:** Required

**Permission Required:** `sales.create`

**Request Body:**
```json
{
  "customer_name": "นายทดสอบ ระบบ",
  "customer_phone": "0801234567",
  "customer_id_card": "1234567890123",
  "motorcycle_id": 1,
  "sale_price": 45000.00,
  "discount": 2000.00,
  "down_payment": 10000.00,
  "payment_method": "cash",
  "notes": "ลูกค้าใหม่"
}
```

### Update Sale

```http
PUT /sales/:id
```

### Delete Sale

```http
DELETE /sales/:id
```

---

## Stock Management

### Branches

#### List All Branches

```http
GET /stock/branches
```

**Authentication:** Required

**Permission Required:** `stock.view`

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "สาขาหลัก",
      "code": "MAIN",
      "address": "123 ถนนพระราม 9",
      "phone": "021234567",
      "is_active": true
    }
  ]
}
```

#### Create Branch

```http
POST /stock/branches
```

**Authentication:** Required

**Permission Required:** `stock.create`

**Request Body:**
```json
{
  "name": "สาขาบางนา",
  "code": "BANGNA",
  "address": "456 ถนนบางนา-ตราด",
  "phone": "027777777",
  "is_active": true
}
```

#### Update Branch

```http
PUT /stock/branches/:id
```

#### Delete Branch

```http
DELETE /stock/branches/:id
```

---

### Warehouses

#### List All Warehouses

```http
GET /stock/warehouses
```

**Authentication:** Required

**Permission Required:** `stock.view`

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "คลังสินค้าหลัก",
      "code": "WH-MAIN",
      "branch_id": 1,
      "branch_name": "สาขาหลัก",
      "is_active": true
    }
  ]
}
```

#### Create Warehouse

```http
POST /stock/warehouses
```

**Request Body:**
```json
{
  "name": "คลังสินค้าสำรอง",
  "code": "WH-BACKUP",
  "branch_id": 1,
  "is_active": true
}
```

#### Update Warehouse

```http
PUT /stock/warehouses/:id
```

#### Delete Warehouse

```http
DELETE /stock/warehouses/:id
```

---

### Stock Items

#### List All Stock Items

```http
GET /stock/items
```

**Authentication:** Required

**Permission Required:** `stock.view`

**Query Parameters:**
- `warehouse_id` (optional): Filter by warehouse
- `low_stock` (optional): Show only low stock items

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "motorcycle_id": 1,
      "motorcycle_license": "กข-1234",
      "warehouse_id": 1,
      "warehouse_name": "คลังสินค้าหลัก",
      "quantity": 1,
      "location": "A-01-01",
      "status": "available",
      "last_updated": "2026-04-23T10:00:00Z"
    }
  ],
  "pagination": { /* ... */ }
}
```

#### Create Stock Item

```http
POST /stock/items
```

**Request Body:**
```json
{
  "motorcycle_id": 2,
  "warehouse_id": 1,
  "quantity": 1,
  "location": "A-01-02",
  "status": "available"
}
```

#### Update Stock Item

```http
PUT /stock/items/:id
```

#### Delete Stock Item

```http
DELETE /stock/items/:id
```

#### Transfer Stock

```http
POST /stock/items/:id/transfer
```

**Description:** Transfer item between warehouses

**Request Body:**
```json
{
  "from_warehouse_id": 1,
  "to_warehouse_id": 2,
  "quantity": 1,
  "notes": "โอนไปสาขาบางนา"
}
```

**Response (200 OK):**
```json
{
  "message": "stock transferred successfully",
  "transfer_id": 123
}
```

---

## Error Responses

All endpoints follow consistent error format:

### 400 Bad Request
```json
{
  "error": "invalid input: price must be positive"
}
```

### 401 Unauthorized
```json
{
  "error": "unauthorized: token expired"
}
```

### 403 Forbidden
```json
{
  "error": "access denied to menu: motorcycles action: delete"
}
```

### 404 Not Found
```json
{
  "error": "motorcycle not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "database connection failed"
}
```

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `page_size`: Items per page (default: 10, max: 100)
- `limit`: Alternative to page_size
- `offset`: Skip N items

**Response Format:**
```json
{
  "data": [ /* items */ ],
  "pagination": {
    "page": 1,
    "page_size": 10,
    "total_items": 150,
    "total_pages": 15
  }
}
```

---

## Search & Filter

Most list endpoints support search:

**Query Parameters:**
- `query`: Search term (searches relevant fields)
- `sort_by`: Sort field
- `order`: Sort order (asc/desc)

**Example:**
```http
GET /motorcycles?query=Honda&sort_by=price&order=desc&page=1&page_size=20
```

---

## Rate Limiting

All endpoints are rate limited:

- **Limit:** 100 requests per minute per IP
- **Header:** `X-RateLimit-Remaining: 95`

**Response when exceeded (429 Too Many Requests):**
```json
{
  "error": "rate limit exceeded. try again later"
}
```

---

## CORS Policy

**Allowed Origins:**
- `http://localhost:5173` (Development)
- `http://10.10.10.68:*` (Production)

**Allowed Methods:**
- GET, POST, PUT, DELETE, OPTIONS

**Allowed Headers:**
- Authorization, Content-Type

---

## Testing with Postman

Import collection:
```
postman/Sunshine-API.postman_collection.json
```

**Environment Variables:**
```
BASE_URL: http://localhost:3008
TOKEN: (will be set after login)
```

**Pre-request Script (Auto-login):**
```javascript
// Set token from environment
pm.request.headers.add({
    key: 'Authorization',
    value: 'Bearer ' + pm.environment.get('TOKEN')
});
```

---

## Summary

**Total Endpoints:** 60+

**Categories:**
- Authentication: 5 endpoints
- Accounts: 4 endpoints
- Menus & Permissions: 8 endpoints
- Motorcycles: 5 endpoints
- Motorcycles Master Data: 20 endpoints (4 per type × 5 types)
- Premiums: 4 endpoints
- Products: 4 endpoints
- Sales: 4 endpoints
- Stock Management: 15 endpoints (branches, warehouses, items)

**Authentication:**
- JWT tokens via Redis
- Permission-based access control
- Menu-driven authorization

**Response Format:**
- Consistent error responses
- Standardized pagination
- Clear success messages
