# Changelog - Sunshine Project

## [v2.0.1] - 2026-04-21

###  Changes

#### Re-enable AutoMigrate
- **GORM AutoMigrate**: เพิ่ม AutoMigrate กลับเข้ามาเพื่อจัดการ schema อัตโนมัติ
- **Organized Structure**: แยก migration logic ออกมาเป็นไฟล์ `migrateGORM.go` แยกจาก `database.go`
- **Modular Functions**: แยกเป็น 5 ฟังก์ชันย่อยตาม module เพื่อความชัดเจน
- **Thai Logs**: ข้อความ log ทั้งหมดเป็นภาษาไทยเพื่อความเข้าใจง่าย
- **Developer Tools**: เพิ่ม `tools/` folder พร้อมเครื่องมือตรวจสอบ entities
- **Simpler Deployment**: ไม่ต้องรัน SQL migrations manually อีกต่อไป
- **CI/CD Integration**: รัน entity check ใน Jenkins pipeline ก่อน tests

**File Structure:**
```
backend/
  database/
    database.go      # Database connections และ management
    migrateGORM.go   # GORM AutoMigrate functions (5 modules)
  test/
    permission_test.go    # Permission tests
    README.md             # Test documentation
  tools/
    check-entities.go     # Check entities executable
    README.md             # Developer tools documentation
    checklib/
      check_entities.go   # Entity checker helper functions
```

**Migration Functions:**
- `AutoMigrateMenuSystem()` - Menu + Permissions (2 tables)
- `AutoMigrateMotorcycles()` - Motorcycles + Master Data (6 tables)
- `AutoMigrateInsurance()` - Insurance tables (3 tables)
- `AutoMigrateStock()` - Stock management (3 tables)
- `AutoMigrateOtherModules()` - Premium, Product, Sell (3 tables)
- `AutoMigrate()` - เรียกทั้งหมด

**What Changed:**
- ✅ สร้างไฟล์ใหม่ `database/migrateGORM.go`
- ✅ แยก GORM AutoMigrate logic ออกจาก `database.go`
- ✅ เรียกใช้ AutoMigrate ใน `main.go` หลัง database connect
- ✅ Migrate entities ทั้งหมด 17 tables แบ่งเป็น 5 กลุ่ม

**Migration Strategy:**
- Schema จะถูกสร้าง/อัพเดทอัตโนมัติเมื่อ backend เริ่มทำงาน
- แสดง log แต่ละ module เพื่อง่ายต่อการ debug
- ปลอดภัยสำหรับ development และ testing
- Production ควรทบทวน schema changes ก่อน deploy

---

## [v2.0.0] - 2026-04-21

###  Major Changes

#### Menu System Refactor
- **Database-Driven Architecture**: ระบบเมนูเปลี่ยนจาก hardcoded definitions เป็น 100% database-driven
- **Menu Hierarchy**: เพิ่มระบบแยกเมนูหลัก (main) และเมนูย่อย (sub-menu)
  - เพิ่มฟิลด์ `menu_level` (1=หลัก, 2=ย่อย)
  - เพิ่มฟิลด์ `show_in_sidebar` (แสดง/ซ่อนใน sidebar)
  - เพิ่มฟิลด์ `is_active` (เปิด/ปิดใช้งาน)
  - เพิ่มฟิลด์ `description` (คำอธิบาย)

#### Backend Changes

**Removed:**
-  ลบ GORM `AutoMigrate` ออกจาก `main.go` (-66 lines)
-  ลบ `EnsurePermissionAdminMenu()` function
-  ลบ hardcoded menu definitions ทั้งหมดจาก `MenuService`

**Updated:**
-  `backend/entities/accounts/menu.go`: เพิ่ม menu_level, show_in_sidebar, is_active
-  `backend/handlers/menu/handler.go`: อัพเดท Response struct ให้รวมฟิลด์ใหม่
-  `backend/handlers/account/routes.go`: เปลี่ยนจาก "accounts" เป็น "permissions" menu
-  `backend/services/menu_service.go`: ลบ hardcoded definitions, ดึงข้อมูลจาก database เท่านั้น

**Database Schema:**
```sql
-- mn_menus table
ALTER TABLE mn_menus ADD COLUMN menu_level INTEGER DEFAULT 1;
ALTER TABLE mn_menus ADD COLUMN show_in_sidebar BOOLEAN DEFAULT true;
ALTER TABLE mn_menus ADD COLUMN is_active BOOLEAN DEFAULT true;
ALTER TABLE mn_menus ADD COLUMN description TEXT;
```

#### Frontend Changes

**Menu Management UI:**
-  Redesign เป็น Grouped Accordion Layout
-  เปลี่ยนสี theme จาก orange-light เป็น gray (bg-gray-50, bg-gray-100, text-gray-700)
-  ลบ emojis ออก ใช้ pipe separators (|) แทน
-  เปลี่ยน status badges เป็น text: "Active" / "Inactive"

**Menu Filtering:**
-  `frontend/src/hooks/useMenu.ts`: เพิ่มเงื่อนไข `show_in_sidebar === true`
-  กรองเมนูตามเงื่อนไข:
  - `permissions.view === true`
  - `menu_level === 1`
  - `is_active === true`
  - `show_in_sidebar === true`

**New Features - Parameters Module:**
-  เพิ่ม `frontend/src/features/parameters/` structure
-  Setup Company features:
  - Creditor Profiles
  - Customer Grades
  - Customer Groups
  - Finance Companies
  - Insurance Companies
  - Name Prefixes
-  Setup Branch (ย้ายจาก stock)
-  Setup Warehouse (ย้ายจาก stock)
-  Setup Product (ย้ายจาก features root)

**Stock Module Restructure:**
-  ย้ายจาก `stock-cost` → `stock/cost`
-  ย้ายจาก `stock-receive` → `stock/receive`
-  ย้ายจาก `stock-transfer` → `stock/transfer`
-  ย้ายจาก `stock-repair` → `stock/repair`
-  ย้ายจาก `stock-inquiry` → `stock/inquiry`

**Shared Components:**
-  เพิ่ม `Pagination` component (frontend/src/shared/components/)
-  เพิ่ม `usePagination` hook (frontend/src/shared/hooks/)
-  เพิ่ม `SearchFilter` component (parameters/shared/)

###  Statistics

**Backend:**
-  Modified: 5 files
-  Removed: ~150 lines (AutoMigrate + hardcoded definitions)
-  Added: ~50 lines (new fields, logging)

**Frontend:**
-  Modified: 85 files
-  Added: 4,519 lines
-  Removed: 402 lines
-  New folders: parameters/, shared/

###  Migration Guide

#### For Existing Installations

1. **Update Database Schema:**
```sql
-- Add new columns to mn_menus
ALTER TABLE mn_menus ADD COLUMN IF NOT EXISTS menu_level INTEGER DEFAULT 1;
ALTER TABLE mn_menus ADD COLUMN IF NOT EXISTS show_in_sidebar BOOLEAN DEFAULT true;
ALTER TABLE mn_menus ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE mn_menus ADD COLUMN IF NOT EXISTS description TEXT;

-- Update existing menus
UPDATE mn_menus SET menu_level = 1 WHERE parent_id IS NULL;
UPDATE mn_menus SET menu_level = 2 WHERE parent_id IS NOT NULL;
UPDATE mn_menus SET show_in_sidebar = true, is_active = true WHERE show_in_sidebar IS NULL;
```

2. **Rebuild Backend:**
```bash
cd backend
go mod tidy
go build -o sunshine
```

3. **Rebuild Frontend:**
```bash
cd frontend
npm install
npm run build
```

4. **Deploy:**
```bash
docker-compose up -d --build
```

###  Breaking Changes

1. **Menu System:**
   - ไม่มี hardcoded menu definitions แล้ว
   - ต้องจัดการเมนูผ่าน Menu Management UI หรือ SQL
   - Main menu ต้องระบุ `menu_level = 1` และ `show_in_sidebar = true` เพื่อแสดงใน sidebar

2. **AutoMigrate:**
   - ไม่มี AutoMigrate ใน main.go แล้ว
   - Database schema ต้องจัดการด้วย migration tools หรือ SQL ตรงๆ

3. **Routes:**
   - Account permissions routes เปลี่ยนจาก menu code `"accounts"` เป็น `"permissions"`

###  Bug Fixes

-  แก้ไขปัญหา menu ที่มี `show_in_sidebar = false` ยังขึ้น sidebar
-  แก้ไขปัญหา path = "#" ที่เกิดจาก hardcoded definitions
-  แก้ไข 403 Forbidden ใน accounts routes

###  Notes

- Branch `main` และ `backend-dev` ถูก sync แล้ว
- Branch `pompam` ถูก merge เข้า main (รวม parameters features)
- การเปลี่ยนแปลงนี้เป็น major version (v2.0.0) เนื่องจากมี breaking changes

###  Related Commits

- `9fdfefd` - fix: update menu filtering logic to include show_in_sidebar condition
- `e5feb4a` - fix: change account routes to use permissions menu instead of accounts
- `ce68556` - style: remove emojis from menu management UI
- `36dc3ab` - style: change orange-light colors to gray in menu management UI
- `ce315be` - refactor: remove GORM AutoMigrate and updateMenuLevels from main.go
- `2af72e6` - feat: redesign menu management UI with grouped accordion layout

---

## [v1.0.0] - 2026-04-20 (Previous Version)

- Initial release with basic menu system
- Hardcoded menu definitions
- AutoMigrate in main.go
- Basic Menu Management UI
