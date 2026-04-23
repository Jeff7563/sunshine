# Sunshine

[![Version](https://img.shields.io/badge/version-2.0.1-blue.svg)](CHANGELOG.md)
[![Go](https://img.shields.io/badge/Go-1.21+-00ADD8.svg)](https://golang.org)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB.svg)](https://reactjs.org)

ระบบจัดการมอเตอร์ไซค์ แยกเป็น backend API, frontend web app, และ infrastructure สำหรับ database และ session store

> ** Version 2.0**: Menu system refactored to 100% database-driven architecture. See [CHANGELOG.md](CHANGELOG.md) for migration guide.

## Stack

- Backend: Go, Gin, GORM
- Frontend: React, Vite, Tailwind CSS
- Primary database: PostgreSQL
- Account/auth source: MySQL
- Session store: Redis
- Deployment: Docker Compose + GitLab CI/CD

## Services And Ports

| Service | Default URL / Port | Notes |
|---------|---------------------|-------|
| Backend API | http://10.10.10.68:3008 | REST API หลัก |
| Frontend | http://10.10.10.68:3009 | React app |
| phpMyAdmin | http://10.10.10.68:8080 | MySQL UI |
| pgAdmin | http://10.10.10.68:8081 | sun@sun.com / sun |
| PostgreSQL | 10.10.10.68:55432 | database `sunshine` |
| MySQL | 10.10.10.68:3306 | database `intranet` |
| Redis | 10.10.10.68:6379 | JWT session / revoke store |

## Architecture

```text
Frontend (React/Vite)
        |
        v
Backend API (Gin)
        |
        +--> PostgreSQL  (business data + menu definitions)
        +--> MySQL       (account/auth source)
        +--> Redis       (active/revoked JWT state)
```

### Menu System Architecture (v2.0)

ระบบเมนูเปลี่ยนจาก hardcoded definitions เป็น **100% database-driven**:

- **Menu Definitions**: เก็บใน PostgreSQL table `mn_menus`
- **User Permissions**: เก็บใน PostgreSQL table `mn_user_menus`
- **Menu Hierarchy**: รองรับเมนูหลัก (menu_level=1) และเมนูย่อย (menu_level=2)
- **Dynamic Sidebar**: แสดงเมนูตาม `show_in_sidebar`, `is_active`, และสิทธิ์ของ user
- **Auto Schema Management**: ใช้ GORM AutoMigrate จัดการ schema อัตโนมัติ

**Menu Table Schema:**
```sql
mn_menus (
  id, code, name, path, icon,
  parent_id, order_num, menu_level,
  show_in_sidebar, is_active, description,
  created_at, updated_at, deleted_at
)
```

## Repository Layout

```text
sunshine/
 backend/         # Go API
    database/
       database.go      # Database connections
       migrateGORM.go   # GORM AutoMigrate functions
    entities/           # GORM models
    handlers/           # HTTP handlers
    middleware/         # Middlewares
    repositories/       # Data access layer
    routes/             # Route definitions
    services/           # Business logic
    test/               # Tests
       permission_test.go    # Permission tests
    tools/              # Developer tools
       check-entities.go     # Check entities tool
       checklib/             # Helper libraries
 frontend/        # React + Vite app
    src/
        features/
           auth/           # Authentication
           menu/           # Menu Management
           permissions/    # User Permissions
           parameters/     # Parameters Module (NEW in v2.0)
              setup-company/
              setup-branch/
              setup-warehouse/
              setup-product/
           stock/          # Stock Management
           motorcycles/    # Motorcycle CRUD
           premiums/       # Premium Management
        shared/             # Shared components (NEW in v2.0)
 docker/          # Compose files and monitoring config
 postman/         # Postman collection
 CHANGELOG.md     # Version history (NEW)
 .gitlab-ci.yml   # Build and deploy pipeline
```

## Main API Endpoints

```text
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /me
GET  /auth/session

GET  /accounts
GET  /accounts/:id
PUT  /accounts/:id/profile

GET  /menus/me
GET  /menus/check/:code
POST /menus/seed

GET  /permissions/menus
POST /permissions/menus
PUT  /permissions/menus/:id
DELETE /permissions/menus/:id
GET  /permissions/accounts
GET  /permissions/accounts/:accUser
POST /permissions/accounts/permissions

GET  /motorcycles
GET  /motorcycles/:id
POST /motorcycles
PUT  /motorcycles/:id
DELETE /motorcycles/:id
GET  /motorcycles/brands
POST /motorcycles/brands
PUT  /motorcycles/brands/:id
DELETE /motorcycles/brands/:id
GET  /motorcycles/types
POST /motorcycles/types
PUT  /motorcycles/types/:id
DELETE /motorcycles/types/:id
GET  /motorcycles/grades
POST /motorcycles/grades
PUT  /motorcycles/grades/:id
DELETE /motorcycles/grades/:id
GET  /motorcycles/colers
POST /motorcycles/colers
PUT  /motorcycles/colers/:id
DELETE /motorcycles/colers/:id
GET  /motorcycles/models
POST /motorcycles/models
PUT  /motorcycles/models/:id
DELETE /motorcycles/models/:id

GET  /premiums
GET  /premiums/reports/overview
GET  /premiums/:id
POST /premiums
PUT  /premiums/:id
DELETE /premiums/:id

GET  /products/types
GET  /products/types/:id
POST /products/types
PUT  /products/types/:id
DELETE /products/types/:id

GET  /sales
GET  /sales/:id
POST /sales
PUT  /sales/:id
DELETE /sales/:id

GET  /stock/branches
GET  /stock/branches/:id
POST /stock/branches
PUT  /stock/branches/:id
DELETE /stock/branches/:id
GET  /stock/warehouses
GET  /stock/warehouses/:id
POST /stock/warehouses
PUT  /stock/warehouses/:id
DELETE /stock/warehouses/:id
GET  /stock/items
GET  /stock/items/:id
POST /stock/items
PUT  /stock/items/:id
DELETE /stock/items/:id

GET  /health
GET  /metrics
```

## API Structure

โครงสร้าง API ของ backend ถูกจัดตาม module และระดับการเข้าถึงดังนี้

### 1. Public Routes

route กลุ่มนี้ไม่ต้องใช้ JWT

- `POST /auth/login`
- `POST /auth/refresh`

ใช้สำหรับเริ่ม session และ refresh token

### 2. Protected Routes

route กลุ่มนี้ต้องส่ง `Authorization: Bearer <token>`

- auth/session: `GET /me`, `GET /auth/session`, `POST /auth/logout`
- account: `GET /accounts`, `GET /accounts/:id`, `PUT /accounts/:id/profile`
- menu ของ account ปัจจุบัน: `GET /menus/me`, `GET /menus/check/:code`, `POST /menus/seed`
- motorcycles: CRUD หลักอยู่ใต้ `/motorcycles` และ master data อยู่ใต้ `/motorcycles/brands`, `/types`, `/grades`, `/colers`, `/models`
- premiums: CRUD อยู่ใต้ `/premiums`
- products: product type CRUD อยู่ใต้ `/products/types`
- sales: CRUD อยู่ใต้ `/sales`
- stock: branch CRUD อยู่ใต้ `/stock/branches`, warehouse CRUD อยู่ใต้ `/stock/warehouses`, stock item CRUD อยู่ใต้ `/stock/items`

### 3. Permission Admin Routes

route กลุ่มนี้นอกจากต้อง login แล้ว ยังต้องมีสิทธิ์ในเมนู **"permissions"** (เปลี่ยนจาก "accounts" ใน v1.0)

- menu management: `GET /permissions/menus`, `POST /permissions/menus`, `PUT /permissions/menus/:id`, `DELETE /permissions/menus/:id`
- account permissions: `GET /permissions/accounts`, `GET /permissions/accounts/:accUser`, `POST /permissions/accounts/permissions`

จุดสำคัญ:

- ระบบสิทธิ์ของโปรเจกต์นี้เป็น **ACL ตามเมนู** ไม่ใช่ RBAC เต็มรูปแบบ
- เมนูทั้งหมดเก็บใน `mn_menus` (database-driven, ไม่มี hardcoded definitions)
- สิทธิ์ user เก็บใน `mn_user_menus`
- action หลักที่ใช้คือ `can_view`, `can_create`, `can_update`, `can_delete`, `can_export`, `can_print`, `can_approve`
- **Menu Hierarchy**: menu_level=1 (หลัก), menu_level=2 (ย่อย)
- **Sidebar Control**: show_in_sidebar=true/false, is_active=true/false

### 4. System Routes

- `GET /health` ใช้เช็กสถานะ service

### 5. Router Composition

backend รวม route ทั้งหมดไว้ที่ [backend/routes/router.go](backend/routes/router.go) แล้วแยก module ย่อยไปตาม handler แต่ละชุด เช่น:

- [backend/handlers/auth/routes.go](backend/handlers/auth/routes.go)
- [backend/handlers/account/routes.go](backend/handlers/account/routes.go)
- [backend/handlers/menu/routes.go](backend/handlers/menu/routes.go)
- [backend/handlers/motorcycles/routes.go](backend/handlers/motorcycles/routes.go)
- [backend/handlers/premiums/routes.go](backend/handlers/premiums/routes.go)
- [backend/handlers/product/routes.go](backend/handlers/product/routes.go)
- [backend/handlers/sell/routes.go](backend/handlers/sell/routes.go)
- [backend/handlers/stock/routes.go](backend/handlers/stock/routes.go)

แนวทางนี้ทำให้ API แยกตาม business module ชัด และแต่ละ module คุม route ของตัวเองได้โดยไม่ไปรวม logic ไว้ไฟล์เดียว

## Authentication

ระบบ auth ปัจจุบันทำงานแบบ JWT Bearer token

- `POST /auth/login` ใช้ตรวจสอบบัญชีจาก MySQL account source
- Backend ออก JWT หลัง login สำเร็จ
- Protected routes ใช้ `Authorization: Bearer <token>`
- Active session และ revoked token ไม่เก็บใน memory แล้ว แต่เก็บใน Redis
- Login ใหม่ของ user เดิมจะ supersede session เก่า
- Logout จะ revoke token ปัจจุบัน
- Refresh token flow ยังเป็น access-token based flow เดิมของระบบ

หมายเหตุ:

- Redis เป็น dependency ของ backend ตอน startup

## Frontend Features

### Core Modules

1. **Authentication & Authorization**
   - Login/Logout
   - JWT Bearer token management
   - Protected routes with permission checks
   - Menu-based access control

2. **Menu Management** (v2.0 - Redesigned)
   - Database-driven menu definitions
   - Grouped accordion layout
   - Menu hierarchy support (main/sub-menus)
   - Show/hide sidebar control
   - Active/inactive status management

3. **Permissions Management**
   - User permission assignment
   - 7 action types: view, create, update, delete, export, print, approve
   - Per-menu permission control

4. **Parameters Module** (NEW in v2.0)
   - **Setup Company**: Creditors, Customers, Finance, Insurance, Name Prefixes
   - **Setup Branch**: Branch management (moved from stock)
   - **Setup Warehouse**: Warehouse management (moved from stock)
   - **Setup Product**: Brand, Color, Model, Price, Size, Style, Type

5. **Stock Management**
   - Cost tracking
   - Receive/Transfer operations
   - Repair management
   - Inquiry and reporting

6. **Business Modules**
   - Motorcycles CRUD
   - Premium management
   - Sales management

### Shared Components (v2.0)

- `Pagination`: Reusable pagination component
- `SearchFilter`: Common search/filter UI
- `usePagination`: Pagination logic hook

## Version Migration (v1.0 → v2.0)

### Breaking Changes

 **Important**: Version 2.0 มีการเปลี่ยนแปลง breaking changes ที่ต้องทำ migration

1. **Database Schema Migration**
```sql
-- Schema will be auto-migrated by GORM on backend startup
-- But you can manually run these if needed:
ALTER TABLE mn_menus ADD COLUMN IF NOT EXISTS menu_level INTEGER DEFAULT 1;
ALTER TABLE mn_menus ADD COLUMN IF NOT EXISTS show_in_sidebar BOOLEAN DEFAULT true;
ALTER TABLE mn_menus ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE mn_menus ADD COLUMN IF NOT EXISTS description TEXT;

-- Update existing menus
UPDATE mn_menus SET menu_level = 1 WHERE parent_id IS NULL;
UPDATE mn_menus SET menu_level = 2 WHERE parent_id IS NOT NULL;
UPDATE mn_menus SET show_in_sidebar = true, is_active = true WHERE show_in_sidebar IS NULL;
```

2. **No AutoMigrate**
   - Backend ใช้ GORM AutoMigrate สำหรับจัดการ schema อัตโนมัติ
   - Schema จะถูกอัพเดทเมื่อ backend เริ่มทำงาน

3. **Menu System Changes**
   - ไม่มี hardcoded menu definitions
   - จัดการเมนูผ่าน Menu Management UI หรือ SQL เท่านั้น
   - Main menu ต้องตั้ง `menu_level=1` และ `show_in_sidebar=true` เพื่อแสดงใน sidebar

4. **Routes Changes**
   - Permission admin routes เปลี่ยนจาก menu code `"accounts"` เป็น `"permissions"`

### What's Removed

-  Hardcoded menu seed data

### What's New

-  100% database-driven menu system
-  Menu hierarchy with levels
-  Sidebar visibility control
-  Parameters module with company/branch/warehouse setup
-  Shared components library
-  Improved Menu Management UI
-  GORM AutoMigrate for schema management

For detailed changes, see [CHANGELOG.md](CHANGELOG.md)

## Premium Reports Deploy And Verify

ใช้กรณีที่เพิ่ม endpoint ใหม่แล้ว remote server ยังตอบ 404

1. Deploy backend/frontend ใหม่บนเครื่องเซิร์ฟเวอร์

```bash
chmod +x scripts/deploy-premiums-reports.sh
./scripts/deploy-premiums-reports.sh
```

2. Verify endpoint ที่เครื่องเซิร์ฟเวอร์หรือเครื่อง client

```bash
chmod +x scripts/verify-premiums-reports.sh
./scripts/verify-premiums-reports.sh http://10.10.10.68:3008
```

3. Verify แบบ PowerShell (Windows)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify-premiums-reports.ps1 -TargetUrl "http://10.10.10.68:3008"
```

ผลลัพธ์ที่ถือว่า endpoint เปิดใช้งานแล้ว:

- `premium_reports_status=200` หรือ `premium_reports_status=401`
- ถ้า Redis ใช้ไม่ได้ backend จะไม่เริ่มทำงาน

## Main API Endpoints

```text
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /me
GET  /auth/session

GET  /menus/me
GET  /motorcycles
GET  /motorcycles/brands
GET  /motorcycles/types
GET  /motorcycles/grades
GET  /motorcycles/colers
GET  /motorcycles/models

GET  /premiums
GET  /sales
GET  /stock/items

GET  /health
```

## Environment Variables

### Backend

ไฟล์หลักคือ [backend/.env](backend/.env)

ตัวแปรสำคัญ:

```env
DATABASE_URL=postgres://sun:sun@localhost:5432/sunshine?sslmode=disable
ACCOUNT_DATABASE_URL=sun:sun@tcp(localhost:3306)/intranet
REDIS_URL=redis://localhost:6379/0
JWT_SECRET=your-secret-key-min-32-characters-long!!
PORT=3008
```

เวลา run ผ่าน Docker Compose สำหรับ backend service ระบบจะ override host จาก `localhost` ไปเป็น Docker service name อัตโนมัติ เช่น:

- PostgreSQL -> `sunshine-postgres`
- MySQL -> `sunshine-mysql`
- Redis -> `sunshine-redis`

### Frontend

ไฟล์หลักคือ [frontend/.env](frontend/.env)

```env
VITE_BACKEND_URL=
VITE_APP_TITLE=Sunshine - ระบบจัดการมอเตอร์ไซค์
```

ถ้า `VITE_BACKEND_URL` ว่าง Frontend จะ fallback ไปที่ host ปัจจุบันของ browser บน port `3008`

ตัวอย่าง:

- เปิดเว็บที่ `http://10.10.10.68:3009` -> frontend จะเรียก API ไปที่ `http://10.10.10.68:3008`
- เปิดเว็บที่ `http://localhost:3009` -> frontend จะเรียก API ไปที่ `http://localhost:3008`

## Running Locally

### 1. Start Infrastructure

จากโฟลเดอร์ [docker](docker)

```bash
docker compose -f docker-compose.infra.yml up -d
```

service ที่จะถูกเริ่ม:

- MySQL
- PostgreSQL
- Redis
- phpMyAdmin
- pgAdmin

### 2. Start Backend

```bash
docker compose -f docker/docker-compose.backend.yml up -d --build
```

หรือรันตรงจากเครื่องในโฟลเดอร์ [backend](backend)

```bash
go mod tidy
go build ./...
go run main.go
```

### 3. Start Frontend

```bash
docker compose -f docker/docker-compose.frontend.yml up -d --build
```

หรือรันตรงจากเครื่องในโฟลเดอร์ [frontend](frontend)

```bash
npm install
npm run dev
```

## Docker Compose Files

- [docker/docker-compose.infra.yml](docker/docker-compose.infra.yml): databases and Redis
- [docker/docker-compose.backend.yml](docker/docker-compose.backend.yml): backend API only
- [docker/docker-compose.frontend.yml](docker/docker-compose.frontend.yml): frontend only
- [docker/docker-compose.yml](docker/docker-compose.yml): full stack in one file

---

## Quick Reference

### Default Credentials

| Service | Username | Password |
|---------|----------|----------|
| PostgreSQL | sun | sun |
| MySQL | sun | sun |
| pgAdmin | sun@sun.com | sun |
| Test User | 67165 | 19061 |

### Database Tables

**Menu System (PostgreSQL):**
- `mn_menus`: Menu definitions with hierarchy
- `mn_user_menus`: User permissions per menu

**Menu Fields:**
- `menu_level`: 1=main menu, 2=sub-menu
- `show_in_sidebar`: true/false
- `is_active`: true/false
- `parent_id`: NULL for main menus, menu ID for sub-menus

### Common Tasks

**Add new menu (SQL):**
```sql
INSERT INTO mn_menus (code, name, path, icon, menu_level, show_in_sidebar, is_active, order_num)
VALUES ('my-menu', 'My Menu', '/my-menu', 'TbLayoutDashboard', 1, true, true, 10);
```

**Grant user permissions:**
```sql
INSERT INTO mn_user_menus (acc_user, menu_id, can_view, can_create, can_update, can_delete)
SELECT '67165', id, true, true, true, true FROM mn_menus WHERE code = 'my-menu';
```

**Check user menus:**
```bash
curl -H "Authorization: Bearer <token>" http://10.10.10.68:3008/menus/me
```

### Troubleshooting

**Menu not showing in sidebar:**
1. Check `show_in_sidebar = true`
2. Check `is_active = true`
3. Check `menu_level = 1` (only main menus show in sidebar)
4. Check user has `can_view = true` permission

**403 Forbidden on routes:**
- Check user has required menu permission in `mn_user_menus`
- Permission admin routes require "permissions" menu access

**Backend won't start:**
- Check Redis is running (required dependency)
- Check PostgreSQL connection
- Check MySQL connection (for account/auth)

---

## Development Tools

### Check Entities

เครื่องมือตรวจสอบ entities และสถานะตารางในฐานข้อมูล

```bash
# รันจากโฟลเดอร์ tools
cd backend/tools
go run check-entities.go
```

**จะแสดง:**
- รายการ entities ทั้งหมด (17 entities)
- ชื่อตารางในฐานข้อมูล  
- สถานะว่าตารางไหนสร้างแล้ว ตารางไหนยังไม่มี

**ใช้เมื่อ:**
- เพิ่ม entity ใหม่ต้องการตรวจสอบว่าเพิ่มใน migration แล้วหรือยัง
- ต้องการดูว่ามีตารางอะไรบ้างในระบบ
- Debug ปัญหา migration

---

## Documentation

- [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) - **High-level system overview and design decisions**
- [CHANGELOG.md](CHANGELOG.md) - Version history and migration guide
- [backend/README.md](backend/README.md) - Backend quick start guide
- [backend/ARCHITECTURE.md](backend/ARCHITECTURE.md) - Backend architecture deep dive
- [backend/API-ENDPOINTS.md](backend/API-ENDPOINTS.md) - API endpoints reference
- [backend/SECURITY-REDIS-JWT.md](backend/SECURITY-REDIS-JWT.md) - JWT & Redis authentication
- [backend/shared/REQUEST_EXAMPLES.md](backend/shared/REQUEST_EXAMPLES.md) - Request/Response examples
- [frontend/README.md](frontend/README.md) - Frontend specific documentation
- [postman/](postman/) - API collection for testing

## License

Proprietary - Sunshine Project

## Database Access

### PostgreSQL

- Container: `sunshine-postgres`
- Database: `sunshine`
- Username: `sun`
- Password: `sun`

ตัวอย่าง:

```bash
docker exec -it sunshine-postgres psql -U sun -d sunshine
```

### MySQL

- Container: `sunshine-mysql`
- Database: `intranet`
- Username: `sun`
- Password: `sun`

ตัวอย่าง:

```bash
docker exec -it sunshine-mysql mysql -u sun -psun intranet
```

## CI/CD

Pipeline อยู่ที่ [.gitlab-ci.yml](.gitlab-ci.yml)

ลำดับการทำงานหลัก:

1. build backend image
2. build frontend image
3. deploy infra
4. wait for PostgreSQL, MySQL, Redis health
5. start backend
6. start frontend
7. run health checks และ dump logs สำคัญ

จุดที่ควรรู้:

- deploy จะตรวจว่ามี [backend/.env](backend/.env) อยู่ใน deploy target ก่อน start backend
- backend ต้องเห็น Redis พร้อมใช้งาน ไม่เช่นนั้น start ไม่ขึ้น

## Postman

Collection อยู่ที่ [postman/Sunshine-API.postman_collection.json](postman/Sunshine-API.postman_collection.json)

ค่าที่ควรตั้ง:

- `base_url = http://10.10.10.68:3008`
- `token` จะถูกใช้หลัง login สำเร็จ

ตัวอย่าง login body:

```json
{
  "AccUser": "X",
  "AccPass": "X"
}
```

## Operational Notes

- ถ้า backend log ว่า database หรือ redis connect ไม่ได้ ให้เช็ก `.env` และ compose override พร้อมกัน
- ถ้า frontend ขึ้น `ERR_CONNECTION_REFUSED` ให้เช็กว่า browser กำลังเรียก `:3008` ของ host เดียวกับหน้าเว็บหรือไม่
- ถ้า login หลุดหลัง deploy/restart ให้เช็ก Redis container ก่อน เพราะ session state อยู่ที่ Redis แล้ว

## Security Notes

- เปลี่ยน `JWT_SECRET` ใน production
- เปลี่ยน default passwords ของ PostgreSQL, MySQL, pgAdmin
- เปิด HTTPS ถ้า expose service ออกภายนอก
- จำกัด access ของ Redis ตาม network ที่ใช้งานจริง
