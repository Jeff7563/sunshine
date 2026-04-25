# Sunshine API Documentation

## Overview

Sunshine Backend API is a RESTful API built with Go Gin framework providing comprehensive management for:
- **Products** (Categories, Brands, Groups, Models, Colors, Grades, Patterns, etc.)
- **Stock Management** (Warehouse, Inbound, Transfer, Repair Jobs)
- **Spare Parts** (Purchase, Returns, Transfers, Inventory)
- **Sales** (Orders, Transactions)
- **Premiums** (Insurance and Premium Management)
- **Accounts & Authentication** (User Management, Roles, Permissions)

**Base URL:** `http://localhost:3008/`

**Default Port:** 3008

---

## Authentication

### JWT Token-Based Authentication

All protected endpoints require a valid JWT token in the `Authorization` header.

**Header Format:**
```
Authorization: Bearer <jwt_token>
```

### Login Endpoint
```http
POST /auth/login
Content-Type: application/json

{
  "username": "user@example.com",
  "password": "password123"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "account": {
      "acc_id": 1052,
      "acc_user": "67165",
      "acc_fname": "ธวัชชัย",
      "acc_lname": "สิทธิขันแก้ว",
      "acc_status": "Admin",
      "role": "Super Admin"
    },
    "menus": [ ... ]
  }
}
```

### Get Current Session (/me)
```http
GET /me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "account": {
    "acc_id": 1052,
    "acc_user": "67165",
    "acc_fname": "ธวัชชัย",
    "acc_lname": "สิทธิขันแก้ว",
    "acc_status": "Admin",
    "role": "Super Admin"
  },
  "menus": [ ... ]
}
```

### Register Endpoint
```http
POST /auth/register
Content-Type: application/json

{
  "username": "newuser@example.com",
  "password": "securePassword123",
  "first_name": "John",
  "last_name": "Doe"
}
```

---

## Middleware Stack

### 1. **CORS Middleware** (Applied to All Routes)
- Allows cross-origin requests from frontend applications
- Supports: GET, POST, PUT, DELETE, PATCH, OPTIONS

### 2. **Authentication Middleware** (Protected Routes)
- Validates JWT token
- Extracts user information to context
- Returns 401 Unauthorized if token is invalid or missing

### 3. **Permission Middleware** (Role-Based Access)
- Checks user permissions for specific menu codes and actions
- Returns 403 Forbidden if user lacks required permissions
- Actions: view, create, update, delete, export, print, approve

### 4. **Rate Limiting Middleware** (Optional)
- Limit: 10 requests per minute per IP
- Returns 429 Too Many Requests if limit exceeded

---

## API Endpoints by Module

### ✅ **PRODUCTS MODULE**

#### Product Categories
```http
GET    /products/categories                    [view]
GET    /products/categories/:id                [view]
POST   /products/categories                    [create]
PUT    /products/categories/:id                [update]
DELETE /products/categories/:id                [delete]
```

**Example - Create Category:**
```http
POST /products/categories
Authorization: Bearer <token>
Content-Type: application/json

{
  "category_name": "Electronics",
  "remark": "Electronic products",
  "is_active": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product category created successfully",
  "data": {
    "category_id": 1,
    "category_name": "Electronics",
    "remark": "Electronic products",
    "is_active": true,
    "created_at": "2026-04-23T10:00:00Z"
  }
}
```

---

#### Product Brands
```http
GET    /products/brands                        [view]
GET    /products/brands/:id                    [view]
POST   /products/brands                        [create]
PUT    /products/brands/:id                    [update]
DELETE /products/brands/:id                    [delete]
```

**Example - Get All Brands:**
```http
GET /products/brands
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "brand_id": 1,
      "brand_name": "Sony",
      "category_id": 5,
      "category": {
        "category_id": 5,
        "category_name": "Electronics"
      },
      "is_active": true
    }
  ]
}
```

---

#### Product Groups
```http
GET    /products/groups                        [view]
GET    /products/groups/:id                    [view]
POST   /products/groups                        [create]
PUT    /products/groups/:id                    [update]
DELETE /products/groups/:id                    [delete]
```

---

#### Product Models
```http
GET    /products/models                        [view]
GET    /products/models/:id                    [view]
POST   /products/models                        [create]
PUT    /products/models/:id                    [update]
DELETE /products/models/:id                    [delete]
```

---

#### Product Colors
```http
GET    /products/colors                        [view]
GET    /products/colors/:id                    [view]
POST   /products/colors                        [create]
PUT    /products/colors/:id                    [update]
DELETE /products/colors/:id                    [delete]
```

---

### ✅ **ACCOUNTS MODULE**

#### Get All Accounts
```http
GET /accounts                                   [view]
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accounts": [
      {
        "acc_id": 1,
        "username": "john.doe",
        "email": "john@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "tel": "0812345678"
      }
    ],
    "total": 1
  }
}
```

---

#### Get Account by ID
```http
GET /accounts/:id                               [view]
Authorization: Bearer <token>
```

---

#### Update Profile
```http
PUT /accounts/:id/profile                       [update]
Authorization: Bearer <token>
Content-Type: application/json

{
  "tel": "0898765432",
  "email": "newemail@example.com",
  "line": "john.doe",
  "facebook": "john.doe.123",
  "nick_name": "Johnny",
  "address": "123 Main St",
  "address_now": "456 Side St"
}
```

**Response:**
```json
{
  "success": true,
  "message": "profile updated successfully"
}
```

---

#### Update User Role
```http
PUT /accounts/:id/role                          [update]
Authorization: Bearer <token>
Content-Type: application/json

{
  "role_id": 2
}
```

---

### ✅ **STOCK MANAGEMENT MODULE**

#### Warehouse Management
```http
GET    /stock/warehouse                         [view]
GET    /stock/warehouse/:id                     [view]
POST   /stock/warehouse                         [create]
PUT    /stock/warehouse/:id                     [update]
DELETE /stock/warehouse/:id                     [delete]
```

---

#### Stock Inbound (รับเข้าสต็อก)
```http
GET    /stock/inbound                           [view]
GET    /stock/inbound/:id                       [view]
POST   /stock/inbound                           [create]
PUT    /stock/inbound/:id                       [update]
DELETE /stock/inbound/:id                       [delete]
```

**Example - Create Inbound:**
```http
POST /stock/inbound
Authorization: Bearer <token>
Content-Type: application/json

{
  "receive_no": "RCV-2026-001",
  "receive_date": "2026-04-23T10:00:00Z",
  "branch_id": 1,
  "supplier_id": 10,
  "warehouse_id": 5,
  "items": [
    {
      "product_id": "PROD-001",
      "quantity": 50,
      "cost": 1500.00
    }
  ]
}
```

---

#### Stock Transfer Between Branches
```http
GET    /stock/transfer/branch                   [view]
GET    /stock/transfer/branch/:id               [view]
POST   /stock/transfer/branch                   [create]
PUT    /stock/transfer/branch/:id               [update]
DELETE /stock/transfer/branch/:id               [delete]
```

---

#### Stock Transfer Between Warehouses
```http
GET    /stock/transfer/warehouse                [view]
GET    /stock/transfer/warehouse/:id            [view]
POST   /stock/transfer/warehouse                [create]
PUT    /stock/transfer/warehouse/:id            [update]
DELETE /stock/transfer/warehouse/:id            [delete]
```

---

#### Repair Jobs (งานซ่อม)
```http
GET    /stock/repair-jobs                       [view]
GET    /stock/repair-jobs/:id                   [view]
POST   /stock/repair-jobs                       [create]
PUT    /stock/repair-jobs/:id                   [update]
DELETE /stock/repair-jobs/:id                   [delete]
```

---

### ✅ **SPARE PARTS MODULE**

#### Purchase Spare Parts
```http
GET    /spareparts/purchase                     [view]
GET    /spareparts/purchase/:id                 [view]
POST   /spareparts/purchase                     [create]
PUT    /spareparts/purchase/:id                 [update]
DELETE /spareparts/purchase/:id                 [delete]
```

---

#### Return Spare Parts to Vendor
```http
GET    /spareparts/return-vendor                [view]
GET    /spareparts/return-vendor/:id            [view]
POST   /spareparts/return-vendor                [create]
PUT    /spareparts/return-vendor/:id            [update]
DELETE /spareparts/return-vendor/:id            [delete]
```

---

#### Transfer Spare Parts Between Branches
```http
GET    /spareparts/transfer-branch              [view]
GET    /spareparts/transfer-branch/:id          [view]
POST   /spareparts/transfer-branch              [create]
PUT    /spareparts/transfer-branch/:id          [update]
DELETE /spareparts/transfer-branch/:id          [delete]
```

---

#### Receive Transferred Spare Parts
```http
GET    /spareparts/transfer-receive             [view]
GET    /spareparts/transfer-receive/:id         [view]
POST   /spareparts/transfer-receive             [create]
PUT    /spareparts/transfer-receive/:id         [update]
DELETE /spareparts/transfer-receive/:id         [delete]
```

---

#### Customer Return Spare Parts
```http
GET    /spareparts/customer-return              [view]
GET    /spareparts/customer-return/:id          [view]
POST   /spareparts/customer-return              [create]
PUT    /spareparts/customer-return/:id          [update]
DELETE /spareparts/customer-return/:id          [delete]
```

---

#### Inventory Adjustment for Spare Parts
```http
GET    /spareparts/inventory-adjust             [view]
GET    /spareparts/inventory-adjust/:id         [view]
POST   /spareparts/inventory-adjust             [create]
PUT    /spareparts/inventory-adjust/:id         [update]
DELETE /spareparts/inventory-adjust/:id         [delete]
```

---

#### Picking Spare Parts
```http
GET    /spareparts/picking                      [view]
GET    /spareparts/picking/:id                  [view]
POST   /spareparts/picking                      [create]
PUT    /spareparts/picking/:id                  [update]
DELETE /spareparts/picking/:id                  [delete]
```

---

### ✅ **SALES MODULE**

#### Sales Orders
```http
GET    /sales/orders                            [view]
GET    /sales/orders/:id                        [view]
POST   /sales/orders                            [create]
PUT    /sales/orders/:id                        [update]
DELETE /sales/orders/:id                        [delete]
```

---

### ✅ **PREMIUMS MODULE**

#### Premium Management
```http
GET    /premiums                                [view]
GET    /premiums/:id                            [view]
POST   /premiums                                [create]
PUT    /premiums/:id                            [update]
DELETE /premiums/:id                            [delete]
```

#### Premium Reports
```http
GET    /premiums/reports/movement               [view]
GET    /premiums/reports/pending-out-of-stock   [view]
GET    /premiums/reports/non-moving             [view]
GET    /premiums/reports/summary                [view]
```

---

### ✅ **MENU & PERMISSIONS MODULE**

#### Get Menus
```http
GET    /menus                                   [view]
Authorization: Bearer <token>
```

---

#### Get User Permissions
```http
GET    /menus/permissions                       [view]
Authorization: Bearer <token>
```

---

#### Update Menu Permissions (Admin Only)
```http
PUT    /menus/permissions/:menu_id              [admin]
Authorization: Bearer <token>
Content-Type: application/json

{
  "actions": ["view", "create", "update", "delete"]
}
```

---

## Additional Account Endpoints

| Endpoint | Menu Code | Permission |
|---|---|---|
| POST /accounts | permissions | create |
| DELETE /accounts/:id | permissions | delete |

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": "error_code",
  "message": "Human-readable error message"
}
```

---

## HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 204 | No Content | Request successful, no content returned |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate resource or constraint violation |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily unavailable |

### ✅ **ACCOUNTS MODULE**

#### Get All Accounts
```http
GET /accounts
Authorization: Bearer <token>
```

#### Create Account
```http
POST /accounts
Authorization: Bearer <token>
Content-Type: application/json

{
  "acc_user": "67165",
  "group_com_id_acc": 1,
  "branch_id": 52,
  "position_id": 28,
  "dep_id": 40
}
```

#### Update Profile (Slim)
```http
PUT /accounts/:id/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "branch_id": 52,
  "position_id": 28,
  "dep_id": 40
}
```

#### Update Role (PostgreSQL)
```http
PUT /accounts/:id/role
Authorization: Bearer <token>
Content-Type: application/json

{
  "role_id": 1
}
```

#### Create Role
```http
POST /roles
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Manager",
  "code": "MANAGER",
  "description": "Branch Manager role",
  "is_active": true
}
```

---

## Common Error Codes

| Error Code | Meaning |
|-----------|---------|
| `INVALID_TOKEN` | JWT token is invalid or expired |
| `MISSING_AUTH` | Authorization header is missing |
| `FORBIDDEN` | User lacks required permissions |
| `NOT_FOUND` | Resource not found |
| `VALIDATION_ERROR` | Input validation failed |
| `DATABASE_ERROR` | Database operation failed |
| `RATE_LIMIT_EXCEEDED` | Too many requests from this IP |

---

## Examples by Language

### cURL
```bash
curl -X GET http://localhost:3008/products/categories \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json"
```

### JavaScript (Fetch)
```javascript
const token = localStorage.getItem('auth_token');

fetch('http://localhost:3008/products/categories', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data));
```

### Python (Requests)
```python
import requests

token = 'your_jwt_token'
headers = {'Authorization': f'Bearer {token}'}

response = requests.get(
    'http://localhost:3008/products/categories',
    headers=headers
)
print(response.json())
```

---

## Rate Limiting

- **Limit:** 10 requests per minute per IP address
- **Response Header:** `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- **Status Code:** 429 (Too Many Requests)

---

## Database Relationships

- **Products** are linked to **Categories**, **Brands**, **Groups**, **Models**
- **Stock Items** are linked to **Products** and **Warehouses**
- **Transfers** maintain relationships between **Branches** and **Warehouses**
- **Spare Parts** follow similar transaction patterns
- **Premiums** are linked to **Products** and **Sales**

---

## Security Notes

1. ✅ All passwords are hashed (bcrypt)
2. ✅ JWT tokens include expiration timestamps
3. ✅ Role-based access control (RBAC) is enforced
4. ✅ CORS is configured for frontend domain
5. ✅ Rate limiting prevents abuse
6. ✅ SQL injection is prevented via GORM parameterized queries

---

## Support & Troubleshooting

**Issue:** 401 Unauthorized
- **Solution:** Verify JWT token is valid and not expired. Re-login if needed.

**Issue:** 403 Forbidden
- **Solution:** Check user permissions. Contact administrator if access is needed.

**Issue:** 429 Rate Limited
- **Solution:** Wait 1 minute before making more requests, or use different IP.

**Issue:** 500 Internal Server Error
- **Solution:** Check server logs. Contact backend administrator.

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.1.1 | 2026-04-24 | Removed generic CRUD endpoint section after unregistering generic routes; kept account POST/DELETE endpoint references |
| 1.1.0 | 2026-04-24 | Added generic CRUD endpoint tables for newly opened resources; normalized entity comments and DB column comment coverage |
| 1.0.0 | 2026-04-23 | Initial API release with full CRUD operations |

---

**Last Updated:** April 24, 2026

**API Version:** 1.1.1

**Framework:** Go Gin Framework

**Database:** PostgreSQL + MySQL (Auth)

**Authentication:** JWT Bearer Token
