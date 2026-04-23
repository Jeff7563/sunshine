# Database Schema Structure (แยกไฟล์ใครไฟล์มัน)

เอกสารนี้อธิบายโครงสร้างใหม่ของ DB schema ที่แยกเป็นโมดูล เพื่อให้แก้ไขง่าย อ่านง่าย และ trace ผลกระทบได้ชัด

## โครงสร้างโฟลเดอร์

- `database/schema/registry.go`
: รวม registry กลาง (`Modules`, `AllEntities`, `HealthCheckEntities`)

- `database/schema/accounts.go`
: ตาราง account/menu/role

- `database/schema/organization.go`
: company/branches/departments

- `database/schema/products.go`
: master + relation ของสินค้า (`pd_*`)

- `database/schema/stock.go`
: stock/inbound/repair/transfer (`st_*`)

- `database/schema/spareparts.go`
: เอกสารอะไหล่ (`sp_*`)

- `database/schema/others.go`
: insurance/premium/sell

## Data Flow ของการสร้างตาราง (DB Result มายังไง)

1. แอปเริ่มต้นจาก `main.go`
2. เรียก `database.AutoMigrate()`
3. `database/migratesGORM.go` เรียก `schema.AllEntities()`
4. `schema.AllEntities()` รวม entities จากทุกโมดูล
5. `gorm.AutoMigrate(...)` สร้าง/อัปเดตตารางตาม struct และ tag
6. ตารางถูกสร้างตามลำดับโมดูล ทำให้ dependency อ่านตามได้ง่าย

ผลลัพธ์ที่ได้:
- ถ้าตารางยังไม่มี: GORM จะสร้างตารางใหม่
- ถ้ามีอยู่แล้ว: GORM จะ sync โครงสร้างที่รองรับ (ไม่ลบทิ้งข้อมูลเดิมเอง)
- FK relation ที่กำหนดใน struct จะช่วยให้ preload/join ชัดเจนขึ้น

## ตัวอย่างตาราง (Table Examples)

| Module | Entity Struct | Table Name | PK | FK เด่น |
|---|---|---|---|---|
| accounts | `Account` | `ac_account` | `AccID` | `RoleID`, `BranchID`, `DepID` |
| products | `Product` | `pd_products` | `product_id` | `product_group`, `brand_id` |
| stock | `StockItem` | `st_stock_items` | `stock_id` | `warehouse_id`, `product_id`, `status_id` |
| spareparts | `PurchaseSP` | `sp_purchase` | `purchase_id` | `branch_id`, `vendor_id`, `created_by` |
| spareparts | `PurchaseSPItem` | `sp_purchase_items` | `item_id` | `purchase_id`, `product_id` |

## ตัวอย่างลำดับการเชื่อมข้อมูล

### กรณีรับซื้ออะไหล่

1. Header เก็บที่ `sp_purchase`
2. รายการสินค้าเก็บที่ `sp_purchase_items`
3. แต่ละรายการอ้างสินค้า `pd_products.product_id`
4. จากนั้นข้อมูลอาจถูกส่งไป stock flow (`st_inbound`, `st_stock_items`) ตาม business process

### กรณีโอนคลัง

1. Header เก็บที่ `st_transfer_warehouse`
2. รายการเก็บที่ `st_transfer_warehouse_items`
3. แต่ละรายการอ้าง `st_stock_items.stock_id`
4. ปลายทางรับโอนผ่าน `st_transfer_receiving` และ `st_transfer_receiving_items`

## วิธีเพิ่มตารางใหม่ (แนะนำ)

1. เลือกไฟล์โมดูลให้ถูก เช่น stock -> `database/schema/stock.go`
2. เพิ่ม entity struct ในโมดูลนั้น
3. ถ้าเป็นตารางสำคัญ ให้เพิ่มใน `HealthCheckEntities()`
4. รัน `go test ./...` หรืออย่างน้อย `go test ./entities/...`

## Quick Check

ใช้ `database/check_entities.go` และ `tools/checklib/check_entities.go`
ซึ่งตอนนี้อ้าง registry เดียวกันแล้ว ลดโอกาส list ไม่ตรงกับ migrate
