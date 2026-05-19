# Sunshine System Overview

**Version:** 2.0.1  
**Technology Stack:** Go (Backend), React (Frontend), PostgreSQL, MySQL, Redis  
**Architecture Pattern:** Layered Architecture with Menu-Based Access Control

---

## Architecture Overview

### High-Level Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│                    (React + Vite + Tailwind)                     │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP/JSON
                         │ JWT Bearer Token
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                     Backend API Layer (Gin)                      │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Middleware Stack                                       │    │
│  │  - CORS                                                 │    │
│  │  - Rate Limiting (100 req/min)                         │    │
│  │  - Authentication (JWT + Redis)                        │    │
│  │  - Permission Check (Menu-based ACL)                   │    │
│  └────────────────────────────────────────────────────────┘    │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Handler Layer                                          │    │
│  │  (HTTP Request/Response)                                │    │
│  └────────────────────────────────────────────────────────┘    │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Service Layer (Optional)                               │    │
│  │  (Business Logic)                                       │    │
│  └────────────────────────────────────────────────────────┘    │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Repository Layer                                       │    │
│  │  (Data Access + GORM)                                   │    │
│  └────────────────────────────────────────────────────────┘    │
└────────────────────────┬────────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
         ↓               ↓               ↓
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ PostgreSQL  │  │   MySQL     │  │   Redis     │
│  (Primary)  │  │  (Account)  │  │ (Sessions)  │
│             │  │             │  │             │
│ - Business  │  │ - Users     │  │ - Active    │
│   Data      │  │ - Auth      │  │   Tokens    │
│ - Menus     │  │   Source    │  │ - Revoked   │
│ - Perms     │  │             │  │   Tokens    │
└─────────────┘  └─────────────┘  └─────────────┘
```

### Deployment Architecture

```text
                    ┌──────────────┐
                    │   Internet   │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  Load Balancer│ (Optional)
                    └──────┬───────┘
                           │
         ┌─────────────────┴─────────────────┐
         │                                   │
    ┌────▼──────┐                      ┌────▼──────┐
    │ Frontend  │                      │ Backend   │
    │  :3009    │────────REST──────────│  :3008    │
    │ (React)   │      API Calls       │   (Go)    │
    └───────────┘                      └────┬──────┘
                                             │
                    ┌────────────────────────┼────────────────────┐
                    │                        │                    │
              ┌─────▼─────┐          ┌──────▼──────┐      ┌──────▼──────┐
              │PostgreSQL │          │    MySQL    │      │    Redis    │
              │   :5432   │          │    :3306    │      │    :6379    │
              └───────────┘          └─────────────┘      └─────────────┘
```

**Ports:**
- Frontend: 3009
- Backend: 3008
- PostgreSQL: 5432 (internal), 55432 (external)
- MySQL: 3306
- Redis: 6379
- phpMyAdmin: 8080
- pgAdmin: 8081

---

## Core Components

### 1. Backend (Go + Gin Framework)

**Location:** `backend/`

**Key Directories:**
- `handlers/` - HTTP request handlers
- `repositories/` - Database access layer
- `services/` - Business logic (JWT, menu service)
- `middleware/` - Auth, CORS, permission checks, rate limiting
- `entities/` - GORM models
- `dto/` - Data Transfer Objects
- `shared/` - Common utilities and response helpers
- `routes/` - Route registration
- `database/` - Database connections and migrations

**Responsibilities:**
- REST API endpoints
- JWT token generation/validation
- Menu-based permission enforcement
- Database operations via GORM
- Session management via Redis
- Auto-migration of database schema

### 2. Frontend (React + Vite)

**Location:** `frontend/`

**Key Directories:**
- `features/` - Feature modules (auth, menu, motorcycles, etc.)
- `shared/` - Shared components (Pagination, SearchFilter)
- `layouts/` - Layout components
- `routes/` - Route definitions
- `services/` - API service layer
- `hooks/` - Custom React hooks

**Responsibilities:**
- User interface
- Client-side routing
- API communication
- JWT token storage (localStorage)
- Protected route guards
- Menu-driven navigation

### 3. Databases

#### PostgreSQL (Primary Database)
**Purpose:** Business data and system configuration

**Key Tables:**
- `mn_menus` - Menu definitions
- `mn_user_menus` - User permissions
- `mc_*` - Motorcycles and related data
- `pm_*` - Premiums
- `st_*` - Stock management
- `pr_*` - Products
- `sl_*` - Sales
- `is_*` - Insurance
- `cp_*` - Companies
- `br_*` - Branches
- `dp_*` - Departments

#### MySQL (Account Source)
**Purpose:** User accounts and authentication

**Key Tables:**
- `accounts` - User account data
- Authentication data (legacy system)

#### Redis (Session Store)
**Purpose:** JWT session management

**Key Patterns:**
- `jwt:session:{token}` - Active sessions
- `jwt:revoked:{token}` - Revoked tokens (blacklist)

**TTL:** Same as JWT token expiry (24h default, 30d with remember-me)

### 5. RBAC System (NEW)

**Location:** UIUKH Backend `src/features/` + Sunshine Frontend `src/features/administration/`

**Key Tables (PostgreSQL):**
- `acc_users` - User accounts (UKH ID, username, full name, last_login)
- `acc_roles` - Role definitions (ADMIN, DEVOPS, SUPERVISOR, STAFF)
- `acc_role_subjects` - User-to-role mappings
- `acc_menus` - Menu hierarchy (main + sub-menus)
- `acc_permissions` - Permission types (VIEW, CREATE, UPDATE, CANCEL, EXPORT, PRINT)
- `acc_role_permissions` - Role-to-menu-permission mappings
- `acc_route_permissions` - API route authorization policies

**Authorization Modes:**
- `PUBLIC` - No authentication required
- `AUTH_ONLY` - JWT token required, any authenticated user
- `RBAC` - Role-based access control (menu_code + permission_code required)

**Deny-First Rule:** If a role has `is_allow = FALSE` for a permission, it's denied immediately (no allow can override)

**Administration Pages:**
1. **Permissions** - Manage user roles and view effective permissions
2. **Accounts** - View-only list of users and roles
3. **Route Policies** - CRUD for API endpoint policies
4. **System Operations** - Configuration for system ops
5. **Menu Management** - Manage menu hierarchy

**Database Reset:**
```bash
cd migrations
./reset_db.ps1  # Windows
./reset_db.sh   # Linux/Mac
```

This seeds:
- 1 Module (ADMIN)
- 4 Roles (ADMIN, DEVOPS, SUPERVISOR, STAFF)
- 6 Permissions (VIEW, CREATE, UPDATE, CANCEL, EXPORT, PRINT)
- 6 Menus (Administration hub + 5 sub-menus)
- 14 Route Policies (API endpoints)
- 1 Test User (UKH ID 67165, DEVOPS role)

### 4. Shared Utilities

**Location:** `backend/shared/response.go`

**Common Types:**
- `ErrorResponse` - Standard error format
- `SuccessResponse` - Standard success format
- `PaginationRequest` - Pagination parameters
- `PaginationResponse` - Pagination metadata
- `DataResponse` - Data with optional pagination

**Helper Functions:**
- `RespondOK()`, `RespondCreated()` - Success responses
- `RespondError()`, `RespondBadRequest()`, `RespondNotFound()` - Error responses
- `RespondUnauthorized()`, `RespondForbidden()` - Auth errors
- `RespondWithPagination()` - Paginated data response
- `GetPaginationParams()`, `CalculatePagination()` - Pagination helpers

---

## Authentication & Session Flow

### 1. Login Flow

```text
┌────────┐                                                    ┌────────┐
│ Client │                                                    │Backend │
└───┬────┘                                                    └───┬────┘
    │                                                             │
    │ POST /auth/login                                           │
    │ { AccUser, AccPass, rememberMe }                          │
    ├────────────────────────────────────────────────────────────>│
    │                                                             │
    │                                    ┌──────────────────┐    │
    │                                    │ 1. Validate      │    │
    │                                    │    credentials   │    │
    │                                    │    (MySQL)       │    │
    │                                    └──────────────────┘    │
    │                                    ┌──────────────────┐    │
    │                                    │ 2. Generate JWT  │    │
    │                                    │    token         │    │
    │                                    │    (HS256)       │    │
    │                                    └──────────────────┘    │
    │                                    ┌──────────────────┐    │
    │                                    │ 3. Store session │    │
    │                                    │    in Redis      │    │
    │                                    │    SET jwt:      │    │
    │                                    │    session:{tok} │    │
    │                                    └──────────────────┘    │
    │                                                             │
    │ { token, account, menus }                                  │
    │<────────────────────────────────────────────────────────────│
    │                                                             │
    │ Store token in localStorage                                │
    │                                                             │
```

**Token Claims:**
```json
{
  "user_id": 1,
  "username": "67165",
  "first_name": "ทดสอบ",
  "last_name": "ระบบ",
  "role": "admin",
  "branch_id": 1,
  "department_id": 1,
  "iat": 1714012800,
  "exp": 1714099200
}
```

**Token Expiry:**
- Default: 24 hours
- Remember Me: 30 days

### 2. Protected Request Flow

```text
┌────────┐                                                    ┌────────┐
│ Client │                                                    │Backend │
└───┬────┘                                                    └───┬────┘
    │                                                             │
    │ GET /motorcycles                                           │
    │ Authorization: Bearer {token}                             │
    ├────────────────────────────────────────────────────────────>│
    │                                                             │
    │                                    ┌──────────────────┐    │
    │                                    │ AuthMiddleware   │    │
    │                                    │ 1. Check revoked │    │
    │                                    │    GET jwt:      │    │
    │                                    │    revoked:{tok} │    │
    │                                    └──────────────────┘    │
    │                                    ┌──────────────────┐    │
    │                                    │ 2. Verify JWT    │    │
    │                                    │    signature     │    │
    │                                    └──────────────────┘    │
    │                                    ┌──────────────────┐    │
    │                                    │ 3. Check active  │    │
    │                                    │    GET jwt:      │    │
    │                                    │    session:{tok} │    │
    │                                    └──────────────────┘    │
    │                                    ┌──────────────────┐    │
    │                                    │ PermissionMW     │    │
    │                                    │ 4. Check menu    │    │
    │                                    │    permission    │    │
    │                                    │    (mn_user_     │    │
    │                                    │     menus)       │    │
    │                                    └──────────────────┘    │
    │                                    ┌──────────────────┐    │
    │                                    │ 5. Handler       │    │
    │                                    │    executes      │    │
    │                                    └──────────────────┘    │
    │                                                             │
    │ { data }                                                   │
    │<────────────────────────────────────────────────────────────│
    │                                                             │
```

### 3. Logout Flow

```text
┌────────┐                                                    ┌────────┐
│ Client │                                                    │Backend │
└───┬────┘                                                    └───┬────┘
    │                                                             │
    │ POST /auth/logout                                          │
    │ Authorization: Bearer {token}                             │
    ├────────────────────────────────────────────────────────────>│
    │                                                             │
    │                                    ┌──────────────────┐    │
    │                                    │ 1. Add to        │    │
    │                                    │    blacklist     │    │
    │                                    │    SET jwt:      │    │
    │                                    │    revoked:{tok} │    │
    │                                    └──────────────────┘    │
    │                                    ┌──────────────────┐    │
    │                                    │ 2. Delete session│    │
    │                                    │    DEL jwt:      │    │
    │                                    │    session:{tok} │    │
    │                                    └──────────────────┘    │
    │                                                             │
    │ { message: "logged out" }                                  │
    │<────────────────────────────────────────────────────────────│
    │                                                             │
    │ Remove token from localStorage                             │
    │                                                             │
```

**Token States:**
1. **ACTIVE** - Valid token, session exists in Redis
2. **REVOKED** - Token in blacklist (after logout)
3. **EXPIRED** - Token TTL expired, auto-deleted from Redis
4. **INVALID** - Invalid signature or parse error

---

## Data Model Overview

### Entity Relationships

```text
┌─────────────────────────────────────────────────────────────────┐
│                        Menu System                               │
│                                                                  │
│  ┌────────────┐                  ┌─────────────────┐           │
│  │  mn_menus  │                  │ mn_user_menus   │           │
│  ├────────────┤                  ├─────────────────┤           │
│  │ id (PK)    │───────┐          │ id (PK)         │           │
│  │ code       │       │          │ acc_user        │           │
│  │ name       │       └─────────>│ menu_id (FK)    │           │
│  │ path       │                  │ can_view        │           │
│  │ icon       │                  │ can_create      │           │
│  │ parent_id  │                  │ can_update      │           │
│  │ menu_level │                  │ can_delete      │           │
│  │ order_num  │                  │ can_export      │           │
│  │ is_active  │                  │ can_print       │           │
│  └────────────┘                  │ can_approve     │           │
│                                   └─────────────────┘           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     Motorcycles Module                           │
│                                                                  │
│  ┌──────────────┐                                               │
│  │ mc_motorcycles│                                               │
│  ├──────────────┤                                               │
│  │ id (PK)      │                                               │
│  │ brand_id (FK)├──────> mc_brands                             │
│  │ model_id (FK)├──────> mc_models                             │
│  │ type_id (FK) ├──────> mc_types                              │
│  │ grade_id (FK)├──────> mc_grades                             │
│  │ coler_id (FK)├──────> mc_colers                             │
│  │ license_plate│                                               │
│  │ chassis_num  │                                               │
│  │ engine_num   │                                               │
│  │ price        │                                               │
│  │ status       │                                               │
│  └──────────────┘                                               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      Stock Module                                │
│                                                                  │
│  ┌─────────────┐       ┌───────────────┐      ┌──────────────┐│
│  │ st_branches │       │ st_warehouses │      │st_stock_items││
│  ├─────────────┤       ├───────────────┤      ├──────────────┤│
│  │ BranchID(PK)│───┐   │WarehouseID(PK)│──┐   │StockID (PK)  ││
│  │ BranchCode  │   │   │ BranchID (FK) │  │   │WarehouseID   ││
│  │ BranchName  │   │   │ WarehouseCode │  │   │  (FK)        ││
│  │ IsActive    │   │   │ WarehouseName │  │   │ItemCode      ││
│  └─────────────┘   │   │ IsActive      │  │   │ItemName      ││
│                    └──>│               │  └──>│Quantity      ││
│                        └───────────────┘      │CostPrice     ││
│                                                │SellPrice     ││
│                                                │IsActive      ││
│                                                └──────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Key Tables

**Menu System:**
- `mn_menus` - Menu definitions with hierarchy (17 entities total)
- `mn_user_menus` - User permissions per menu (7 actions per menu)

**Business Modules:**
- `mc_*` - Motorcycles (6 tables: main + 5 master data)
- `pm_premiums` - Premium items
- `pr_products_type` - Product types
- `sl_sell` - Sales records
- `st_*` - Stock (3 tables: branches, warehouses, items)
- `is_*` - Insurance (3 tables: main, companies, types)
- `cp_companys` - Companies
- `br_*` - Branches (2 tables: main, types)
- `dp_departments` - Departments

**Account System (MySQL):**
- `accounts` - User account data

---

## Permission Model

### Menu-Based Access Control (ACL)

**Not Role-Based (RBAC)** - Permissions are granted per menu per user, not per role.

### Permission Structure

```text
┌────────────────────────────────────────────────────────┐
│                    Permission Check                     │
│                                                         │
│  User (acc_user) ──> Menu (menu_id) ──> Actions       │
│                                                         │
│  Example:                                               │
│  User "67165" → "motorcycles" menu → {                 │
│    can_view: true,                                      │
│    can_create: true,                                    │
│    can_update: true,                                    │
│    can_delete: false,                                   │
│    can_export: false,                                   │
│    can_print: false,                                    │
│    can_approve: false                                   │
│  }                                                      │
└────────────────────────────────────────────────────────┘
```

### 7 Permission Actions

1. **can_view** - View/list data
2. **can_create** - Create new records
3. **can_update** - Update existing records
4. **can_delete** - Delete records
5. **can_export** - Export data (PDF, Excel)
6. **can_print** - Print reports
7. **can_approve** - Approve workflows

### Menu Hierarchy

**Menu Levels:**
- `menu_level = 1` - Main menu (shows in sidebar)
- `menu_level = 2` - Sub-menu (nested under parent)

**Visibility Control:**
- `show_in_sidebar` - Show/hide in navigation
- `is_active` - Enable/disable menu

**Example:**
```sql
-- Main menu
INSERT INTO mn_menus (code, name, menu_level, show_in_sidebar, is_active, order_num)
VALUES ('motorcycles', 'จัดการมอเตอร์ไซค์', 1, true, true, 1);

-- Sub-menu
INSERT INTO mn_menus (code, name, menu_level, parent_id, show_in_sidebar, is_active, order_num)
VALUES ('motorcycles-brands', 'ยี่ห้อรถ', 2, 1, false, true, 1);
```

### Permission Check Flow

```text
1. Extract user_id from JWT token
2. Extract menu_code from route path
3. Query mn_user_menus:
   WHERE acc_user = {user_id}
   AND menu_id = (SELECT id FROM mn_menus WHERE code = {menu_code})
4. Check action permission (e.g., can_create for POST requests)
5. Allow/Deny request
```

**Middleware:** `middleware/permission.go`

---

## API Design Overview

### RESTful Conventions

**Resource-based URLs:**
```
GET    /motorcycles          # List all
GET    /motorcycles/:id      # Get one
POST   /motorcycles          # Create
PUT    /motorcycles/:id      # Update
DELETE /motorcycles/:id      # Delete
```

**Master Data Pattern:**
```
GET    /motorcycles/brands
POST   /motorcycles/brands
PUT    /motorcycles/brands/:id
DELETE /motorcycles/brands/:id
```

### Standardized Responses

**Success Response:**
```json
{
  "message": "success",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "error": "error message"
}
```

**Paginated Response:**
```json
{
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "page_size": 10,
    "total_items": 150,
    "total_pages": 15
  }
}
```

### Response Helpers

All handlers use `shared.Respond*()` helpers:
```go
shared.RespondOK(c, data)                    // 200
shared.RespondCreated(c, data)               // 201
shared.RespondBadRequest(c, err)             // 400
shared.RespondUnauthorized(c, message)       // 401
shared.RespondForbidden(c, message)          // 403
shared.RespondNotFound(c, message)           // 404
shared.RespondError(c, statusCode, message)  // Custom
shared.RespondWithPagination(c, data, pagination) // 200 + pagination
```

### Common Request Types

**Pagination:**
```go
type PaginationRequest struct {
    Page     int `form:"page"`
    PageSize int `form:"page_size"`
    Limit    int `form:"limit"`
    Offset   int `form:"offset"`
}
```

**Search:**
```go
type SearchRequest struct {
    Query   string `form:"query"`
    Filters map[string]interface{} `form:"filters"`
    SortBy  string `form:"sort_by"`
    Order   string `form:"order"` // asc, desc
}
```

### Rate Limiting

- **Limit:** 100 requests per minute per IP
- **Header:** `X-RateLimit-Remaining`
- **Response:** `429 Too Many Requests`

### CORS Policy

**Allowed Origins:**
- `http://localhost:5173` (Development)
- `http://10.10.10.68:*` (Production)

**Allowed Methods:** GET, POST, PUT, DELETE, OPTIONS

**Allowed Headers:** Authorization, Content-Type

---

## Module Structure

### Backend Module Pattern

Each business module follows this structure:

```text
handlers/{module}/
  ├── handler.go          # HTTP handlers
  └── routes.go           # Route registration

repositories/
  └── {module}_repository.go   # Data access

services/ (optional)
  └── {module}_service.go      # Business logic

dto/{module}/
  └── dto.go              # Request/Response types

entities/{module}/
  └── {entity}.go         # GORM models
```

**Example: Motorcycles Module**

```text
handlers/motorcycles/
  ├── motorcycles.go      # Main CRUD handlers
  ├── brands.go           # Brand handlers
  ├── types.go            # Type handlers
  ├── models.go           # Model handlers
  ├── grades.go           # Grade handlers
  ├── colers.go           # Color handlers
  └── routes.go           # All routes

repositories/
  └── motorcycles_repository.go

entities/motorcycles/
  ├── motorcycles.go
  ├── motorcycles_brand.go
  ├── motorcycles_types.go
  ├── motorcycles_model.go
  ├── motorcycles_grade.go
  └── motorcycles_coler.go
```

### Package Naming Convention

- Repository: `{domain}repo`
- Service: `{domain}service`
- DTO: `{domain}dto`
- Entity: Keep in `entities/{domain}/`

**Example:**
```go
import (
    motorcyclesrepo "sunshine/repositories"
    motorcyclesdto "sunshine/dto/motorcycles"
)
```

### Frontend Module Pattern

```text
features/{module}/
  ├── pages/              # Page components
  ├── components/         # Feature-specific components
  ├── hooks/              # Feature-specific hooks
  ├── services/           # API calls
  ├── types/              # TypeScript types
  └── utils/              # Feature utilities
```

---

## Key Workflows

### 1. Add New Menu

**Backend:**
```sql
-- 1. Add menu definition
INSERT INTO mn_menus (code, name, path, icon, menu_level, order_num, show_in_sidebar, is_active)
VALUES ('my-menu', 'My Menu', '/my-menu', 'TbLayoutDashboard', 1, 10, true, true);

-- 2. Grant user permission
INSERT INTO mn_user_menus (acc_user, menu_id, can_view, can_create, can_update, can_delete)
SELECT '67165', id, true, true, true, true FROM mn_menus WHERE code = 'my-menu';
```

**Frontend:**
```typescript
// Menu will appear automatically after login
// Frontend fetches menus from GET /menus/me
```

### 2. Add New CRUD Module

**Steps:**
1. Create entity in `entities/{module}/`
2. Add to `database/migratesGORM.go`
3. Create repository in `repositories/`
4. Create DTO in `dto/{module}/`
5. Create handler in `handlers/{module}/`
6. Register routes in `handlers/{module}/routes.go`
7. Add routes to `routes/router.go`
8. Restart backend (auto-migration runs)

### 3. User Registration Flow

**Current:** Manual user creation in MySQL `accounts` table (legacy system)

**Future:** User registration API endpoint

### 4. Deploy New Version

**CI/CD Pipeline:**
```text
1. Build backend Docker image
2. Build frontend Docker image
3. Deploy infrastructure (PostgreSQL, MySQL, Redis)
4. Wait for database health checks
5. Deploy backend (auto-migration runs)
6. Deploy frontend
7. Verify health endpoints
```

**Manual Deploy:**
```bash
# 1. Update code
git pull

# 2. Rebuild images
docker build -f backend/Dockerfile -t sunshine-backend:latest backend
docker build -f frontend/Dockerfile -t sunshine-frontend:latest frontend

# 3. Restart services
cd docker
docker compose -f docker-compose.backend.yml down
docker compose -f docker-compose.backend.yml up -d
docker compose -f docker-compose.frontend.yml down
docker compose -f docker-compose.frontend.yml up -d

# 4. Check logs
docker logs sunshine-backend
docker logs sunshine-frontend
```

---

## Constraints / Important Notes

### 1. Database Dependencies

**Hard Requirements:**
- **PostgreSQL** - Must be running before backend starts
- **MySQL** - Must be running (account source)
- **Redis** - Must be running (backend won't start without Redis)

**Startup Order:**
1. PostgreSQL, MySQL, Redis
2. Backend (connects to all 3)
3. Frontend (connects to backend)

### 2. Migration Strategy

**Auto-Migration:** Backend uses GORM AutoMigrate
- Runs on every startup
- Creates missing tables
- Adds missing columns
- **Does NOT** drop columns or modify existing data

**Manual Migration Required For:**
- Renaming columns
- Changing column types
- Complex data transformations
- Dropping tables

### 3. Session State

**Redis is Stateful:**
- All active sessions stored in Redis
- Redis restart = all users logged out
- No session persistence (in-memory only)

**Recommendation:**
- Use Redis persistence (RDB or AOF) in production
- Or implement Redis cluster with replication

### 4. Menu System Changes (v2.0)

**Breaking Change:**
- No hardcoded menu definitions
- Must seed menus via SQL or Menu Management UI
- Backend won't create default menus automatically

**Migration Required:**
```sql
-- Seed default menus after first deployment
INSERT INTO mn_menus (code, name, path, icon, menu_level, show_in_sidebar, is_active, order_num)
VALUES 
  ('motorcycles', 'จัดการมอเตอร์ไซค์', '/motorcycles', 'TbMotorbike', 1, true, true, 1),
  ('premiums', 'จัดการพรีเมี่ยม', '/premiums', 'TbGift', 1, true, true, 2),
  ('stock', 'จัดการสต็อก', '/stock', 'TbPackage', 1, true, true, 3);
```

### 5. Performance Considerations

**Pagination is Mandatory:**
- All list endpoints support pagination
- Default page_size: 10
- Max page_size: 100
- Use `?page=1&page_size=20`

**Query Optimization:**
- Use indexes on foreign keys
- Use `Preload` for eager loading
- Avoid N+1 queries
- Use `Select` to limit columns

**Redis Performance:**
- Redis GET: < 1ms
- JWT validation: ~2.5ms per request
- Minimal impact on request latency

### 6. Security Notes

**Token Security:**
- JWT_SECRET must be 32+ characters
- Change default passwords in production
- Use HTTPS in production
- Redis should not be exposed publicly

**Password Storage:**
- Legacy system (MySQL accounts) - check existing hash algorithm
- New passwords should use bcrypt with cost 10+

### 7. Error Handling

**Standardized Errors:**
- All errors use `shared.ErrorResponse`
- Return appropriate HTTP status codes
- Log errors with context

**Error Status Codes:**
- 400 - Bad Request (validation errors)
- 401 - Unauthorized (invalid/expired token)
- 403 - Forbidden (no permission)
- 404 - Not Found (resource doesn't exist)
- 500 - Internal Server Error (unexpected errors)

### 8. Testing

**Unit Tests:**
- Located in `backend/test/`
- Run: `go test ./...`
- Permission tests: `test/permission_test.go`

**Manual Testing:**
- Postman collection: `postman/Sunshine-API.postman_collection.json`
- Set `base_url` and `token` variables

### 9. Entity Constraints

**Stock Module:**
- Branch → Warehouse → StockItem (dependency order)
- Warehouse cannot be deleted if has stock items
- Use soft delete (`deleted_at`) for most tables

**Motorcycle Module:**
- License plate must be unique
- Chassis number must be unique
- Foreign keys: brand, model, type, grade, color

---

## Design Decisions

### 1. Why Menu-Based ACL Instead of RBAC?

**Decision:** Use menu-based permissions instead of traditional role-based access control

**Reasons:**
- Simpler for end-users to understand ("can this user access this menu?")
- Direct mapping from UI to permissions (every menu has permission row)
- Flexible - each user can have custom permissions
- No role hierarchy complexity
- Frontend menu rendering driven by backend permissions

**Trade-offs:**
- More database rows (one per user per menu)
- Cannot easily clone "role" to new user (must copy all menu permissions)
- No role templates

**Mitigation:**
- Menu Management UI to bulk assign permissions
- SQL scripts for common permission sets

### 2. Why Three Separate Databases?

**Decision:** PostgreSQL (primary) + MySQL (accounts) + Redis (sessions)

**Reasons:**
- **MySQL (accounts)** - Legacy system, existing user data
- **PostgreSQL (primary)** - Better support for complex queries, JSON, arrays
- **Redis (sessions)** - Fast in-memory store for session state

**Trade-offs:**
- Increased deployment complexity
- No foreign key constraints between MySQL and PostgreSQL
- More connection overhead

**Mitigation:**
- Use `acc_user` (username) as soft foreign key
- Backend validates user exists before operations

### 3. Why GORM AutoMigrate?

**Decision:** Use GORM AutoMigrate instead of manual migration scripts

**Reasons:**
- Automatic schema updates on deployment
- No manual migration files to maintain
- Reduces human error in schema changes
- Fast iteration during development

**Trade-offs:**
- Cannot drop columns automatically
- Cannot rename columns (creates new column)
- No migration rollback
- Complex migrations require manual SQL

**Mitigation:**
- Keep migration history in `CHANGELOG.md`
- Manual SQL scripts for complex migrations
- Database backups before major changes

### 4. Why JWT with Redis Instead of Stateless JWT?

**Decision:** Store JWT session state in Redis instead of pure stateless JWT

**Reasons:**
- Instant token revocation on logout
- Prevent token reuse after password change
- Track active sessions
- Support "logout all devices"

**Trade-offs:**
- Redis is now a hard dependency
- Not truly stateless
- Redis restart = all users logged out

**Mitigation:**
- Redis persistence (RDB/AOF)
- Health check on backend startup
- Clear error message if Redis unavailable

### 5. Why Layered Architecture Instead of Microservices?

**Decision:** Monolithic backend with layered architecture instead of microservices

**Reasons:**
- Team size (small team)
- Simpler deployment and debugging
- No network overhead between services
- Shared database transactions
- Faster initial development

**Trade-offs:**
- Cannot scale individual modules independently
- All modules share same runtime
- Coupling between modules

**Mitigation:**
- Clear layer separation (handler, service, repository)
- Package boundaries prevent tight coupling
- Can extract modules to microservices later if needed

### 6. Why React Without State Management Library?

**Decision:** Use React without Redux/Zustand/Recoil

**Reasons:**
- Application is relatively simple (CRUD + auth)
- Context API sufficient for global state (auth, theme)
- Each page manages its own state
- Reduces bundle size

**Trade-offs:**
- Prop drilling in some components
- No centralized state debugging
- May need refactor if app grows complex

**Mitigation:**
- Use Context for truly global state
- Custom hooks for shared logic
- Can add state library later if needed

### 7. Why Gin Framework Instead of Standard Library?

**Decision:** Use Gin framework instead of Go standard library `net/http`

**Reasons:**
- Faster routing (radix tree)
- Middleware support out-of-box
- Easy request binding and validation
- JSON response helpers
- Better error handling
- Large community and ecosystem

**Trade-offs:**
- External dependency
- Framework lock-in
- Slightly higher learning curve

**Mitigation:**
- Gin is stable and widely used
- Can wrap Gin handlers for testability
- Keep business logic in services (framework-agnostic)

### 8. Why Store Tokens in localStorage Instead of Cookies?

**Decision:** Store JWT in localStorage instead of httpOnly cookies

**Reasons:**
- Simpler implementation (no cookie management)
- Works with CORS easily
- Client controls token lifecycle
- No CSRF protection needed

**Trade-offs:**
- Vulnerable to XSS attacks
- Token accessible to JavaScript

**Mitigation:**
- Short token expiry (24 hours)
- Sanitize all user inputs
- Use CSP headers
- Can migrate to httpOnly cookies later

### 9. Why No API Versioning?

**Decision:** No API versioning (e.g., `/api/v1/`)

**Reasons:**
- Internal application (not public API)
- Frontend and backend deployed together
- Breaking changes coordinated
- Simpler URLs

**Trade-offs:**
- Cannot support multiple API versions
- Breaking changes require frontend update
- No gradual migration

**Mitigation:**
- Semantic versioning in CHANGELOG.md
- Backward-compatible changes when possible
- Coordinate frontend/backend deployments
- Can add versioning later if needed (external API)

### 10. Why Manual Permission Seeding Instead of Default Admin?

**Decision:** No default admin user or permissions created automatically

**Reasons:**
- Explicit permission grants (security best practice)
- Avoid "god mode" admin accounts
- Force deliberate permission decisions
- Audit trail of permission grants

**Trade-offs:**
- Must manually seed initial admin permissions
- Cannot login immediately after fresh install
- More setup steps

**Mitigation:**
- Provide SQL seed script in documentation
- Menu seeding endpoint: `POST /menus/seed`
- Clear setup instructions in README.md

---

## Summary

**Sunshine** is a **layered monolithic** application with:
- **Menu-based ACL** for permissions
- **JWT + Redis** for sessions
- **GORM AutoMigrate** for schema management
- **Multi-database** architecture (PostgreSQL + MySQL + Redis)
- **RESTful API** with standardized responses
- **Modular structure** with clear layer separation

The system prioritizes:
- **Simplicity** over complexity
- **Explicit** over implicit
- **Database-driven** over hardcoded
- **Standardization** over customization

Key characteristics:
- Small team friendly
- Easy to deploy (Docker Compose)
- Clear separation of concerns
- Extensible (add modules without major refactor)
- Production-ready with proper error handling and logging
