# DB Table Samples - Complete Schema Reference (ตัวอย่างโครงตารางแบบเต็ม)

เอกสารนี้เป็นอ้างอิงอย่างเต็มรูปแบบสำหรับโครงสร้างตารางทั้งระบบ ครอบคลุมทั้ง schema, columns, types, constraints, sample data, และ relationships

---

## Table of Contents (สารบัญ)

1. [A) Accounts & Permission (บัญชีและสิทธิ์)](#a-accounts--permission)
2. [B) Organization (องค์กร)](#b-organization)
3. [C) Products (สินค้า)](#c-products)
4. [D) Stock (คลังสินค้า)](#d-stock)
5. [E) Spare Parts (อะไหล่)](#e-spare-parts)
6. [F) Other Modules (อื่น ๆ)](#f-other-modules)
7. [Query Examples (ตัวอย่าง Query)](#query-examples)

---

## A) Accounts & Permission (บัญชีและสิทธิ์)

### A.1 ac_account

**Description**: บัญชีผู้ใช้ระบบ

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| AccID | INT | PK | Yes | รหัสบัญชีผู้ใช้ |
| AccUser | VARCHAR(255) | UNIQUE | Yes | ชื่อผู้ใช้ (username) |
| AccPass | VARCHAR(255) | - | Yes | รหัสผ่าน (encrypted) |
| GroupComID_acc | INT | FK | Yes | FK -> companys.company_id |
| BranchID | INT | FK | Yes | FK -> branches.BranchID |
| DepID | INT | FK | No | FK -> departments.department_id |
| PositionID | INT | FK | No | FK -> positions.PositionID (external) |
| RoleID | INT | FK | Yes | FK -> ac_roles.id |
| AccFname | VARCHAR(255) | - | Yes | ชื่อจริง |
| AccLname | VARCHAR(255) | - | Yes | นามสกุล |
| NickName_acc | VARCHAR(100) | - | No | ชื่อเล่น |
| Email | VARCHAR(255) | UNIQUE | No | อีเมล |
| AccTel | VARCHAR(20) | - | No | เบอร์โทรศัพท์ |
| AccSex | VARCHAR(10) | - | No | เพศ |
| IDCard | VARCHAR(20) | - | No | เลขบัตรประชาชน |
| AccStatus | VARCHAR(50) | - | No | สถานะบัญชี (ACTIVE/INACTIVE) |
| OnOff | VARCHAR(10) | - | No | สถานะเปิด/ปิด (ON/OFF) |
| AccStart | TIMESTAMP | - | No | วันที่เริ่มงาน |
| AccEnd | TIMESTAMP | - | No | วันที่สิ้นสุดงาน |
| UpdatePassDate | TIMESTAMP | - | No | วันที่เปลี่ยนรหัสล่าสุด |

**Primary & Foreign Keys**:
- PK: `AccID`
- FK: `RoleID -> ac_roles.id`, `BranchID -> branches.BranchID`, `DepID -> departments.department_id`, `GroupComID_acc -> companys.company_id`

**Sample Data**:

| AccID | AccUser | AccFname | AccLname | Email | RoleID | BranchID | AccStatus |
|---|---|---|---|---|---|---|---|
| 1 | admin | Admin | User | admin@sunshine.co | 1 | 1 | ACTIVE |
| 2 | staff01 | John | Doe | john@sunshine.co | 2 | 1 | ACTIVE |
| 3 | manager01 | Jane | Smith | jane@sunshine.co | 3 | 2 | ACTIVE |

---

### A.2 ac_roles

**Description**: บทบาท/สิทธิ์ของผู้ใช้

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| id | INT | PK | Yes | รหัสบทบาท |
| RoleName | VARCHAR(255) | UNIQUE | Yes | ชื่อบทบาท (ADMIN, MANAGER, STAFF) |
| Description | TEXT | - | No | คำอธิบาย |

**Sample Data**:

| id | RoleName | Description |
|---|---|---|
| 1 | ADMIN | ผู้ดูแลระบบ |
| 2 | STAFF | พนักงาน |
| 3 | MANAGER | ผู้จัดการ |
| 4 | SUPERVISOR | หัวหน้า |

---

### A.3 ac_menus_main

**Description**: เมนูหลักของระบบ

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| id | INT | PK | Yes | รหัสเมนู |
| MenuName | VARCHAR(255) | - | Yes | ชื่อเมนู |
| MenuPath | VARCHAR(500) | - | No | path ของเมนู |
| MenuIcon | VARCHAR(100) | - | No | icon |
| ParentID | INT | FK (self) | No | FK -> ac_menus_main.id (self-reference) |
| MenuOrder | INT | - | No | ลำดับการแสดง |
| IsActive | BOOLEAN | - | No | สถานะใช้งาน |

**Sample Data**:

| id | MenuName | MenuPath | ParentID |
|---|---|---|---|
| 1 | Dashboard | /dashboard | NULL |
| 2 | Products | /products | NULL |
| 3 | Product Master | /products/master | 2 |
| 4 | Stock | /stock | NULL |

---

### A.4 ac_user_menus

**Description**: เมนูที่ได้รับสิทธิ์สำหรับผู้ใช้

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| id | INT | PK | Yes | รหัส |
| user_id | INT | FK | Yes | FK -> ac_account.AccID |
| menu_id | INT | FK | Yes | FK -> ac_menus_main.id |
| CanRead | BOOLEAN | - | No | สิทธิ์อ่าน |
| CanCreate | BOOLEAN | - | No | สิทธิ์สร้าง |
| CanUpdate | BOOLEAN | - | No | สิทธิ์แก้ไข |
| CanDelete | BOOLEAN | - | No | สิทธิ์ลบ |

**Sample Data**:

| id | user_id | menu_id | CanRead | CanCreate | CanUpdate | CanDelete |
|---|---|---|---|---|---|---|
| 1 | 1 | 1 | true | true | true | true |
| 2 | 2 | 2 | true | true | false | false |
| 3 | 3 | 4 | true | true | true | false |

---

## B) Organization (องค์กร)

### B.1 branches

**Description**: สาขาขององค์กร

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| BranchID | INT | PK | Yes | รหัสสาขา |
| BranchName | VARCHAR(255) | - | Yes | ชื่อสาขา |
| companys_types_id | INT | FK | No | FK -> branches_types.Branch_Types_ID |
| BranchAddress | VARCHAR(500) | - | No | ที่อยู่สาขา |
| province_id | INT | FK | No | FK -> province master (external) |
| BranchTel | VARCHAR(20) | - | No | เบอร์โทรสาขา |
| BranchEmail | VARCHAR(255) | - | No | อีเมลสาขา |
| IsActive | BOOLEAN | - | No | สถานะใช้งาน |

**Primary & Foreign Keys**:
- PK: `BranchID`
- FK: `companys_types_id -> branches_types.Branch_Types_ID`

**Sample Data**:

| BranchID | BranchName | companys_types_id | BranchAddress | IsActive |
|---|---|---|---|---|
| 1 | Bangkok Main | 1 | 123 Rama 4 Rd | true |
| 2 | Chiang Mai | 1 | 456 Huay Kaew Rd | true |
| 3 | Phuket | 2 | 789 Phang Nga Rd | true |

---

### B.2 branches_types

**Description**: ประเภทของสาขา

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| Branch_Types_ID | INT | PK | Yes | รหัสประเภทสาขา |
| BranchTypeName | VARCHAR(255) | UNIQUE | Yes | ชื่อประเภท (HQ, BRANCH, SERVICE) |
| Description | TEXT | - | No | คำอธิบาย |

**Sample Data**:

| Branch_Types_ID | BranchTypeName |
|---|---|
| 1 | Main Branch |
| 2 | Service Center |
| 3 | Sales Point |

---

### B.3 companys

**Description**: บริษัท/หน่วยงาน

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| company_id | INT | PK | Yes | รหัสบริษัท |
| company_name | VARCHAR(255) | UNIQUE | Yes | ชื่อบริษัท |
| company_address | VARCHAR(500) | - | No | ที่อยู่บริษัท |
| tax_id | VARCHAR(20) | - | No | เลขประจำตัวผู้เสียภาษีอากร |
| is_active | BOOLEAN | - | No | สถานะใช้งาน |

**Sample Data**:

| company_id | company_name | tax_id |
|---|---|---|
| 1 | Sunshine Co., Ltd. | 1234567890 |
| 2 | Sunshine Service | 0987654321 |

---

### B.4 departments

**Description**: แผนก/ส่วนงาน

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| department_id | INT | PK | Yes | รหัสแผนก |
| department_name | VARCHAR(255) | - | Yes | ชื่อแผนก |
| companys_types_id | INT | FK | No | FK -> branches_types.Branch_Types_ID |
| department_desc | TEXT | - | No | คำอธิบาย |

**Primary & Foreign Keys**:
- PK: `department_id`
- FK: `companys_types_id -> branches_types.Branch_Types_ID`

**Sample Data**:

| department_id | department_name | companys_types_id |
|---|---|---|
| 1 | Sales | 1 |
| 2 | Warehouse | 1 |
| 3 | Admin | 1 |

---

## C) Products (สินค้า)

### C.1 pd_product_categories

**Description**: หมวดหมู่สินค้า

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| category_id | INT | PK | Yes | รหัสหมวดหมู่ |
| category_name | VARCHAR(255) | UNIQUE | Yes | ชื่อหมวดหมู่ |
| category_desc | TEXT | - | No | คำอธิบาย |
| is_active | BOOLEAN | - | No | สถานะใช้งาน |

**Sample Data**:

| category_id | category_name |
|---|---|
| 1 | Brake Parts |
| 2 | Engine Parts |
| 3 | Suspension |

---

### C.2 pd_product_brands

**Description**: ยี่ห้อสินค้า

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| brand_id | INT | PK | Yes | รหัสยี่ห้อ |
| brand_name | VARCHAR(255) | UNIQUE | Yes | ชื่อยี่ห้อ |
| category_id | INT | FK | No | FK -> pd_product_categories.category_id |
| brand_origin | VARCHAR(100) | - | No | ประเทศ |
| is_active | BOOLEAN | - | No | สถานะใช้งาน |

**Primary & Foreign Keys**:
- PK: `brand_id`
- FK: `category_id -> pd_product_categories.category_id`

**Sample Data**:

| brand_id | brand_name | category_id | brand_origin |
|---|---|---|---|---|
| 1 | Bosch | 1 | Germany |
| 2 | Toyota | 2 | Japan |
| 3 | Brembo | 1 | Italy |

---

### C.3 pd_product_groups

**Description**: กลุ่มสินค้า

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| group_id | INT | PK | Yes | รหัสกลุ่ม |
| group_name | VARCHAR(255) | - | Yes | ชื่อกลุ่ม |
| category_id | INT | FK | No | FK -> pd_product_categories.category_id |
| group_desc | TEXT | - | No | คำอธิบาย |

**Sample Data**:

| group_id | group_name | category_id |
|---|---|---|
| 1 | Brake Pads | 1 |
| 2 | Engine Oil | 2 |
| 3 | Air Filter | 2 |

---

### C.4 pd_product_models

**Description**: รุ่นอาคารยนต์

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| model_id | INT | PK | Yes | รหัสรุ่น |
| model_name | VARCHAR(255) | - | Yes | ชื่อรุ่น |
| brand_id | INT | FK | Yes | FK -> pd_product_brands.brand_id |
| model_year | INT | - | No | ปีรุ่น |

**Primary & Foreign Keys**:
- PK: `model_id`
- FK: `brand_id -> pd_product_brands.brand_id`

**Sample Data**:

| model_id | model_name | brand_id | model_year |
|---|---|---|---|---|
| 1 | Corolla | 2 | 2020 |
| 2 | Camry | 2 | 2021 |

---

### C.5 pd_product_sub_models

**Description**: ตัวแบบอาคารยนต์

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| sub_model_id | INT | PK | Yes | รหัสตัวแบบ |
| sub_model_name | VARCHAR(255) | - | Yes | ชื่อตัวแบบ |
| model_id | INT | FK | Yes | FK -> pd_product_models.model_id |

**Primary & Foreign Keys**:
- PK: `sub_model_id`
- FK: `model_id -> pd_product_models.model_id`

**Sample Data**:

| sub_model_id | sub_model_name | model_id |
|---|---|---|
| 1 | Standard | 1 |
| 2 | Executive | 1 |

---

### C.6 pd_product_colors

**Description**: สีสินค้า

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| color_id | INT | PK | Yes | รหัสสี |
| color_name | VARCHAR(100) | UNIQUE | Yes | ชื่อสี |
| color_code | VARCHAR(20) | - | No | รหัสสี (hex) |

**Sample Data**:

| color_id | color_name | color_code |
|---|---|---|
| 1 | Black | #000000 |
| 2 | White | #FFFFFF |
| 3 | Red | #FF0000 |

---

### C.7 pd_product_patterns

**Description**: ลายสินค้า

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| design_id | INT | PK | Yes | รหัสลาย |
| design_name | VARCHAR(255) | - | Yes | ชื่อลาย |
| brand_id | INT | FK | No | FK -> pd_product_brands.brand_id |
| model_id | INT | FK | No | FK -> pd_product_models.model_id |

**Sample Data**:

| design_id | design_name | brand_id |
|---|---|---|
| 1 | Leather Pattern | 1 |
| 2 | Carbon Fiber | 1 |

---

### C.8 pd_engine_sizes

**Description**: ขนาดเครื่องยนต์

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| size_id | INT | PK | Yes | รหัสขนาด |
| size_name | VARCHAR(100) | UNIQUE | Yes | ชื่อขนาด (เช่น 1600cc, 2000cc) |

**Sample Data**:

| size_id | size_name |
|---|---|
| 1 | 1600cc |
| 2 | 2000cc |
| 3 | 2500cc |

---

### C.9 pd_vehicle_conditions

**Description**: สภาพอาคารยนต์

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| cond_id | INT | PK | Yes | รหัสสภาพ |
| cond_name | VARCHAR(100) | UNIQUE | Yes | ชื่อสภาพ (NEW, USED, RECONDITION) |

**Sample Data**:

| cond_id | cond_name |
|---|---|
| 1 | NEW |
| 2 | USED |
| 3 | RECONDITION |

---

### C.10 pd_products_grades

**Description**: เกรด/คุณภาพสินค้า

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| grade_id | INT | PK | Yes | รหัสเกรด |
| grade_name | VARCHAR(100) | UNIQUE | Yes | ชื่อเกรด (A, B, C) |
| description | TEXT | - | No | คำอธิบาย |

**Sample Data**:

| grade_id | grade_name |
|---|---|
| 1 | Grade A |
| 2 | Grade B |
| 3 | Grade C |

---

### C.11 pd_products

**Description**: สินค้า (หลัก)

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| product_id | VARCHAR(100) | PK | Yes | รหัสสินค้า |
| product_name_en | VARCHAR(500) | - | Yes | ชื่อสินค้า (EN) |
| product_name_th | VARCHAR(500) | - | No | ชื่อสินค้า (TH) |
| product_desc | TEXT | - | No | คำอธิบาย |
| product_group | INT | FK | No | FK -> pd_product_groups.group_id |
| brand_id | INT | FK | No | FK -> pd_product_brands.brand_id |
| is_active | BOOLEAN | - | No | สถานะใช้งาน |
| created_at | TIMESTAMP | - | No | วันสร้าง |
| updated_at | TIMESTAMP | - | No | วันแก้ไข |

**Primary & Foreign Keys**:
- PK: `product_id`
- FK: `product_group -> pd_product_groups.group_id`, `brand_id -> pd_product_brands.brand_id`

**Sample Data**:

| product_id | product_name_en | product_name_th | product_group | brand_id | is_active |
|---|---|---|---|---|---|
| P-0001 | Brake Pads | ผ้าเบรก | 1 | 1 | true |
| P-0002 | Air Filter | ไส้กรองอากาศ | 3 | 2 | true |
| P-0003 | Engine Oil | น้ำมันเครื่อง | 2 | 3 | true |

---

### C.12 pd_product_standard_prices

**Description**: ราคามาตรฐานสินค้า

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| price_id | INT | PK | Yes | รหัสราคา |
| brand_id | INT | FK | No | FK -> pd_product_brands.brand_id |
| model_id | INT | FK | No | FK -> pd_product_models.model_id |
| sub_model_id | INT | FK | No | FK -> pd_product_sub_models.sub_model_id |
| cond_id | INT | FK | No | FK -> pd_vehicle_conditions.cond_id |
| design_id | INT | FK | No | FK -> pd_product_patterns.design_id |
| color_id | INT | FK | No | FK -> pd_product_colors.color_id |
| size_id | INT | FK | No | FK -> pd_engine_sizes.size_id |
| standard_price | DECIMAL(12,2) | - | No | ราคามาตรฐาน |
| effective_date | TIMESTAMP | - | No | วันที่มีผล |

**Sample Data**:

| price_id | brand_id | model_id | standard_price |
|---|---|---|---|
| 1 | 1 | 1 | 15000.00 |
| 2 | 2 | 1 | 12000.00 |

---

### C.13 pd_product_branches

**Description**: ข้อมูลสินค้าตามสาขา

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| id | INT | PK | Yes | รหัส |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| category_id | INT | FK | No | FK -> pd_product_categories.category_id |
| product_group | INT | FK | No | FK -> pd_product_groups.group_id |
| is_selling | BOOLEAN | - | No | ขายหรือไม่ |

**Sample Data**:

| id | branch_id | product_id | is_selling |
|---|---|---|---|
| 1 | 1 | P-0001 | true |
| 2 | 2 | P-0001 | true |

---

## D) Stock (คลังสินค้า)

### D.1 st_warehouse

**Description**: คลัง

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| warehousepart_id | INT | PK | Yes | รหัสคลัง |
| warehouse_name | VARCHAR(255) | - | Yes | ชื่อคลัง |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| warehouse_address | VARCHAR(500) | - | No | ที่อยู่คลัง |
| is_active | BOOLEAN | - | No | สถานะใช้งาน |

**Primary & Foreign Keys**:
- PK: `warehousepart_id`
- FK: `branch_id -> branches.BranchID`

**Sample Data**:

| warehousepart_id | warehouse_name | branch_id |
|---|---|---|
| 1 | Main Warehouse | 1 |
| 2 | Secondary Warehouse | 1 |
| 3 | Chiang Mai Warehouse | 2 |

---

### D.2 st_stock_status

**Description**: สถานะสต็อก

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| status_id | INT | PK | Yes | รหัสสถานะ |
| status_name | VARCHAR(100) | UNIQUE | Yes | ชื่อสถานะ (ACTIVE, DEFECTIVE, EXPIRED) |
| warehouse_id | INT | FK | Yes | FK -> st_warehouse.warehousepart_id |
| status_desc | TEXT | - | No | คำอธิบาย |

**Primary & Foreign Keys**:
- PK: `status_id`
- FK: `warehouse_id -> st_warehouse.warehousepart_id`

**Sample Data**:

| status_id | status_name | warehouse_id |
|---|---|---|
| 1 | ACTIVE | 1 |
| 2 | DEFECTIVE | 1 |
| 3 | EXPIRED | 1 |

---

### D.3 st_stock_items

**Description**: รายการสต็อก

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| stock_id | INT | PK | Yes | รหัสสต็อก |
| warehouse_id | INT | FK | Yes | FK -> st_warehouse.warehousepart_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| status_id | INT | FK | Yes | FK -> st_stock_status.status_id |
| quantity | INT | - | No | จำนวนคงเหลือ |
| last_counted | TIMESTAMP | - | No | นับสต็อกครั้งสุดท้าย |
| created_at | TIMESTAMP | - | No | วันสร้าง |

**Primary & Foreign Keys**:
- PK: `stock_id`
- FK: `warehouse_id -> st_warehouse.warehousepart_id`, `product_id -> pd_products.product_id`, `status_id -> st_stock_status.status_id`

**Sample Data**:

| stock_id | warehouse_id | product_id | status_id | quantity |
|---|---|---|---|---|
| 1 | 1 | P-0001 | 1 | 150 |
| 2 | 1 | P-0002 | 1 | 75 |
| 3 | 2 | P-0001 | 1 | 200 |

---

### D.4 st_inbound

**Description**: เอกสารรับสินค้า (header)

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| inbound_id | INT | PK | Yes | รหัสเอกสารรับ |
| inbound_no | VARCHAR(100) | UNIQUE | Yes | เลขเอกสารรับ |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| warehouse_id | INT | FK | Yes | FK -> st_warehouse.warehousepart_id |
| supplier_id | INT | FK | No | FK -> supplier master (external) |
| inbound_date | TIMESTAMP | - | Yes | วันที่รับ |
| created_by | INT | FK | No | FK -> ac_account.AccID |
| status | VARCHAR(50) | - | No | สถานะ (DRAFT, CONFIRMED, RECEIVED) |

**Sample Data**:

| inbound_id | inbound_no | branch_id | warehouse_id | inbound_date | status |
|---|---|---|---|---|---|
| 1 | IB-001 | 1 | 1 | 2025-01-15 | RECEIVED |
| 2 | IB-002 | 1 | 1 | 2025-01-20 | CONFIRMED |

---

### D.5 st_inbound_items

**Description**: รายการรับสินค้า (items)

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัสรายการ |
| inbound_id | INT | FK | Yes | FK -> st_inbound.inbound_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| qty_ordered | INT | - | Yes | จำนวนที่สั่ง |
| qty_received | INT | - | No | จำนวนที่รับ |
| unit_price | DECIMAL(12,2) | - | No | ราคาต่อหน่วย |

**Primary & Foreign Keys**:
- PK: `item_id`
- FK: `inbound_id -> st_inbound.inbound_id`, `product_id -> pd_products.product_id`

**Sample Data**:

| item_id | inbound_id | product_id | qty_ordered | qty_received | unit_price |
|---|---|---|---|---|---|
| 1 | 1 | P-0001 | 100 | 100 | 150.00 |
| 2 | 1 | P-0002 | 50 | 50 | 120.00 |

---

### D.6 st_costing

**Description**: เอกสารคำนวณต้นทุน

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| costing_id | INT | PK | Yes | รหัส |
| inbound_id | INT | FK | Yes | FK -> st_inbound.inbound_id |
| supplier_id | INT | FK | No | FK -> supplier master (external) |
| total_cost | DECIMAL(12,2) | - | No | ต้นทุนรวม |
| created_by | INT | FK | No | FK -> ac_account.AccID |
| created_date | TIMESTAMP | - | No | วันสร้าง |

**Sample Data**:

| costing_id | inbound_id | total_cost |
|---|---|---|
| 1 | 1 | 22500.00 |

---

### D.7 st_repair_jobs

**Description**: งานซ่อม

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| job_id | INT | PK | Yes | รหัสงาน |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| staff_id | INT | FK | No | FK -> ac_account.AccID (staff who reports) |
| mechanic_id | INT | FK | No | FK -> ac_account.AccID (mechanic) |
| job_status | VARCHAR(50) | - | No | สถานะ (PENDING, IN_PROGRESS, COMPLETED) |
| start_date | TIMESTAMP | - | No | วันเริ่ม |
| end_date | TIMESTAMP | - | No | วันสิ้นสุด |

**Sample Data**:

| job_id | branch_id | staff_id | mechanic_id | job_status |
|---|---|---|---|---|
| 1 | 1 | 2 | 3 | COMPLETED |

---

### D.8 st_repair_items

**Description**: รายการซ่อม

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| repair_item_id | INT | PK | Yes | รหัส |
| job_id | INT | FK | Yes | FK -> st_repair_jobs.job_id |
| description | TEXT | - | No | รายละเอียด |
| cost | DECIMAL(12,2) | - | No | ค่าซ่อม |

**Sample Data**:

| repair_item_id | job_id | description | cost |
|---|---|---|---|
| 1 | 1 | Brake pads replacement | 500.00 |

---

### D.9-11 st_transfer_branch / st_transfer_branch_items / st_transfer_warehouse / st_transfer_warehouse_items

**Description**: การโอนสินค้าระหว่างสาขา/คลัง

**Table Structure (st_transfer_branch)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| transfer_id | INT | PK | Yes | รหัส |
| from_branch_id | INT | FK | Yes | FK -> branches.BranchID |
| to_branch_id | INT | FK | Yes | FK -> branches.BranchID |
| from_warehouse_id | INT | FK | Yes | FK -> st_warehouse.warehousepart_id |
| to_warehouse_id | INT | FK | Yes | FK -> st_warehouse.warehousepart_id |
| transfer_staff_id | INT | FK | No | FK -> ac_account.AccID |
| approver_id | INT | FK | No | FK -> ac_account.AccID (nullable) |
| transfer_date | TIMESTAMP | - | No | วันโอน |
| status | VARCHAR(50) | - | No | สถานะ |

**Table Structure (st_transfer_branch_items)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| transfer_id | INT | FK | Yes | FK -> st_transfer_branch.transfer_id |
| stock_id | INT | FK | Yes | FK -> st_stock_items.stock_id |
| qty_transferred | INT | - | Yes | จำนวนโอน |

**Sample Data (st_transfer_branch)**:

| transfer_id | from_branch_id | to_branch_id | status |
|---|---|---|---|
| 1 | 1 | 2 | COMPLETED |

---

### D.12-13 st_transfer_receiving / st_transfer_receiving_items

**Description**: การรับสินค้าโอน

**Table Structure (st_transfer_receiving)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| receiving_id | INT | PK | Yes | รหัส |
| dispatch_branch_id | INT | FK | Yes | FK -> branches.BranchID |
| receiving_branch_id | INT | FK | Yes | FK -> branches.BranchID |
| to_warehouse_id | INT | FK | Yes | FK -> st_warehouse.warehousepart_id |
| sender_staff_id | INT | FK | No | FK -> ac_account.AccID |
| receiver_staff_id | INT | FK | No | FK -> ac_account.AccID |
| approver_id | INT | FK | No | FK -> ac_account.AccID |
| receiving_date | TIMESTAMP | - | No | วันรับ |
| status | VARCHAR(50) | - | No | สถานะ |

**Table Structure (st_transfer_receiving_items)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| receiving_id | INT | FK | Yes | FK -> st_transfer_receiving.receiving_id |
| stock_id | INT | FK | Yes | FK -> st_stock_items.stock_id |
| qty_received | INT | - | Yes | จำนวนรับ |

---

## E) Spare Parts (อะไหล่)

### E.1 sp_purchase

**Description**: เอกสารรับซื้ออะไหล่ (header)

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| purchase_id | INT | PK | Yes | รหัส |
| purchase_no | VARCHAR(100) | UNIQUE | Yes | เลขเอกสาร |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| vendor_id | INT | FK | No | FK -> supplier/vendor master (external) |
| po_date | TIMESTAMP | - | No | วันสั่ง |
| created_by | INT | FK | No | FK -> ac_account.AccID |
| status | VARCHAR(50) | - | No | สถานะ |

**Sample Data**:

| purchase_id | purchase_no | branch_id | status |
|---|---|---|---|
| 1 | PO-SP-001 | 1 | RECEIVED |
| 2 | PO-SP-002 | 1 | PENDING |

---

### E.2 sp_purchase_items

**Description**: รายการรับซื้ออะไหล่

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| purchase_id | INT | FK | Yes | FK -> sp_purchase.purchase_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| qty_ordered | INT | - | Yes | จำนวนสั่ง |
| qty_received | INT | - | No | จำนวนรับ |
| unit_price | DECIMAL(12,2) | - | No | ราคาต่อหน่วย |

**Primary & Foreign Keys**:
- PK: `item_id`
- FK: `purchase_id -> sp_purchase.purchase_id`, `product_id -> pd_products.product_id`

**Sample Data**:

| item_id | purchase_id | product_id | qty_ordered | qty_received |
|---|---|---|---|---|
| 1 | 1 | P-0001 | 100 | 100 |
| 2 | 1 | P-0002 | 50 | 50 |

---

### E.3-4 sp_return_vendor / sp_return_vendor_items

**Description**: เอกสารคืนอะไหล่ให้ผู้ขาย

**Table Structure (sp_return_vendor)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| return_id | INT | PK | Yes | รหัส |
| return_no | VARCHAR(100) | UNIQUE | Yes | เลขเอกสาร |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| purchase_id | INT | FK | No | FK -> sp_purchase.purchase_id |
| vendor_id | INT | FK | No | FK -> supplier/vendor master (external) |
| created_by | INT | FK | No | FK -> ac_account.AccID |
| return_date | TIMESTAMP | - | No | วันคืน |

**Table Structure (sp_return_vendor_items)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| return_id | INT | FK | Yes | FK -> sp_return_vendor.return_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| qty_returned | INT | - | Yes | จำนวนคืน |
| reason | VARCHAR(500) | - | No | เหตุผล |

---

### E.5-6 sp_transfer_branch / sp_transfer_branch_items

**Description**: เอกสารโอนอะไหล่ระหว่างสาขา

**Table Structure (sp_transfer_branch)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| transfer_id | INT | PK | Yes | รหัส |
| from_branch_id | INT | FK | Yes | FK -> branches.BranchID |
| to_branch_id | INT | FK | Yes | FK -> branches.BranchID |
| warehouse_id | INT | FK | No | FK -> st_warehouse.warehousepart_id |
| created_by | INT | FK | No | FK -> ac_account.AccID |
| approver_id | INT | FK | No | FK -> ac_account.AccID |
| transfer_date | TIMESTAMP | - | No | วันโอน |
| status | VARCHAR(50) | - | No | สถานะ |

**Table Structure (sp_transfer_branch_items)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| transfer_id | INT | FK | Yes | FK -> sp_transfer_branch.transfer_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| qty_transferred | INT | - | Yes | จำนวนโอน |

---

### E.7-8 sp_transfer_receive / sp_transfer_receive_items

**Description**: เอกสารรับสินค้าโอนอะไหล่

**Table Structure (sp_transfer_receive)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| receive_id | INT | PK | Yes | รหัส |
| transfer_id | INT | FK | Yes | FK -> sp_transfer_branch.transfer_id |
| to_branch_id | INT | FK | Yes | FK -> branches.BranchID |
| warehouse_id | INT | FK | No | FK -> st_warehouse.warehousepart_id |
| sender_emp_id | INT | FK | No | FK -> ac_account.AccID |
| receiver_emp_id | INT | FK | No | FK -> ac_account.AccID |
| approver_id | INT | FK | No | FK -> ac_account.AccID |
| receive_date | TIMESTAMP | - | No | วันรับ |

**Table Structure (sp_transfer_receive_items)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| receive_id | INT | FK | Yes | FK -> sp_transfer_receive.receive_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| qty_received | INT | - | Yes | จำนวนรับ |

---

### E.9-10 sp_customer_return / sp_customer_return_items

**Description**: เอกสารรับคืนอะไหล่จากลูกค้า

**Table Structure (sp_customer_return)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| return_id | INT | PK | Yes | รหัส |
| return_no | VARCHAR(100) | UNIQUE | Yes | เลขเอกสาร |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| customer_id | INT | FK | No | FK -> customer master (external) |
| return_emp_id | INT | FK | No | FK -> ac_account.AccID |
| return_date | TIMESTAMP | - | No | วันคืน |
| return_reason | VARCHAR(500) | - | No | เหตุผล |

**Table Structure (sp_customer_return_items)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| return_id | INT | FK | Yes | FK -> sp_customer_return.return_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| qty_returned | INT | - | Yes | จำนวนคืน |

---

### E.11-12 sp_inventory_adjust / sp_inventory_adjust_items

**Description**: เอกสารปรับปรุงสินค้าอะไหล่

**Table Structure (sp_inventory_adjust)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| adjust_id | INT | PK | Yes | รหัส |
| adjust_no | VARCHAR(100) | UNIQUE | Yes | เลขเอกสาร |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| warehouse_id | INT | FK | No | FK -> st_warehouse.warehousepart_id |
| adjust_date | TIMESTAMP | - | No | วันปรับปรุง |
| reason | VARCHAR(500) | - | No | เหตุผล (LOSS, DAMAGE, SHRINKAGE) |

**Table Structure (sp_inventory_adjust_items)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| adjust_id | INT | FK | Yes | FK -> sp_inventory_adjust.adjust_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| qty_adjust | INT | - | Yes | จำนวนปรับปรุง (บวก/ลบ) |

---

### E.13-14 sp_picking / sp_picking_items

**Description**: เอกสารเลือก/บรรจุสินค้าอะไหล่

**Table Structure (sp_picking)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| picking_id | INT | PK | Yes | รหัส |
| picking_no | VARCHAR(100) | UNIQUE | Yes | เลขเอกสาร |
| branch_id | INT | FK | Yes | FK -> branches.BranchID |
| warehouse_id | INT | FK | No | FK -> st_warehouse.warehousepart_id |
| picking_date | TIMESTAMP | - | No | วันเลือก |
| status | VARCHAR(50) | - | No | สถานะ |

**Table Structure (sp_picking_items)**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| item_id | INT | PK | Yes | รหัส |
| picking_id | INT | FK | Yes | FK -> sp_picking.picking_id |
| product_id | VARCHAR(100) | FK | Yes | FK -> pd_products.product_id |
| qty_picking | INT | - | Yes | จำนวนเลือก |

---

## F) Other Modules (อื่น ๆ)

### F.1 isr_insurances

**Description**: ประกันภัย

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| insurance_id | INT | PK | Yes | รหัส |
| insurance_name | VARCHAR(255) | - | Yes | ชื่อประกัน |
| insurance_company_id | INT | FK | No | FK -> isr_insurance_companys.company_id |
| insurance_type_id | INT | FK | No | FK -> isr_insurance_types.type_id |
| premium_amount | DECIMAL(12,2) | - | No | จำนวนเบี้ย |

---

### F.2 isr_insurance_companys

**Description**: บริษัทประกัน

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| company_id | INT | PK | Yes | รหัส |
| company_name | VARCHAR(255) | UNIQUE | Yes | ชื่อบริษัท |

---

### F.3 isr_insurance_types

**Description**: ประเภทประกัน

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| type_id | INT | PK | Yes | รหัส |
| type_name | VARCHAR(255) | UNIQUE | Yes | ชื่อประเภท |

---

### F.4 pm_premiums

**Description**: เบี้ยประกัน

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| premium_id | INT | PK | Yes | รหัส |
| insurance_id | INT | FK | No | FK -> isr_insurances.insurance_id |
| premium_amount | DECIMAL(12,2) | - | No | จำนวนเบี้ย |
| effective_date | TIMESTAMP | - | No | วันมีผล |

---

### F.5 sl_sell

**Description**: เอกสารขาย

**Table Structure**:

| Column | Type | Key | Required | Note |
|---|---|---|---|---|
| sell_id | INT | PK | Yes | รหัส |
| sell_no | VARCHAR(100) | UNIQUE | Yes | เลขเอกสาร |
| sell_date | TIMESTAMP | - | No | วันขาย |
| customer_id | INT | FK | No | FK -> customer master (external) |
| total_amount | DECIMAL(12,2) | - | No | รวมทั้งสิ้น |

---

## Query Examples (ตัวอย่าง Query)

### Query 1: ดูยอดคงเหลือสินค้าตามคลัง

```sql
SELECT
  s.stock_id,
  s.product_id,
  p.product_name_th,
  s.warehouse_id,
  s.quantity,
  st.status_name
FROM st_stock_items s
JOIN pd_products p ON s.product_id = p.product_id
JOIN st_stock_status st ON s.status_id = st.status_id
WHERE s.quantity > 0
ORDER BY s.warehouse_id, s.stock_id DESC;
```

### Query 2: ดูเอกสารรับซื้อพร้อมรายการ

```sql
SELECT
  h.purchase_id,
  h.purchase_no,
  d.item_id,
  d.product_id,
  p.product_name_th,
  d.qty_ordered,
  d.qty_received,
  d.unit_price
FROM sp_purchase h
JOIN sp_purchase_items d ON d.purchase_id = h.purchase_id
JOIN pd_products p ON d.product_id = p.product_id
ORDER BY h.purchase_id DESC, d.item_id ASC;
```

### Query 3: รายงานสต็อกต่ำกว่ามาตรฐาน

```sql
SELECT
  s.stock_id,
  s.product_id,
  p.product_name_th,
  w.warehouse_name,
  s.quantity,
  b.BranchName
FROM st_stock_items s
JOIN pd_products p ON s.product_id = p.product_id
JOIN st_warehouse w ON s.warehouse_id = w.warehousepart_id
JOIN branches b ON w.branch_id = b.BranchID
WHERE s.quantity < 50
ORDER BY s.quantity ASC;
```

### Query 4: ตรวจสอบการโอนสินค้า

```sql
SELECT
  t.transfer_id,
  b1.BranchName as from_branch,
  b2.BranchName as to_branch,
  ti.stock_id,
  p.product_name_th,
  ti.qty_transferred,
  t.status
FROM st_transfer_branch t
JOIN branches b1 ON t.from_branch_id = b1.BranchID
JOIN branches b2 ON t.to_branch_id = b2.BranchID
JOIN st_transfer_branch_items ti ON t.transfer_id = ti.transfer_id
JOIN st_stock_items s ON ti.stock_id = s.stock_id
JOIN pd_products p ON s.product_id = p.product_id
ORDER BY t.transfer_id DESC;
```

### Query 5: ดูรายการซื้ออะไหล่ของสาขาต่างๆ

```sql
SELECT
  h.purchase_no,
  b.BranchName,
  d.product_id,
  p.product_name_th,
  d.qty_received,
  d.unit_price,
  (d.qty_received * d.unit_price) as total_line
FROM sp_purchase h
JOIN branches b ON h.branch_id = b.BranchID
JOIN sp_purchase_items d ON h.purchase_id = d.purchase_id
JOIN pd_products p ON d.product_id = p.product_id
ORDER BY h.purchase_id DESC;
```

### Query 6: ตรวจสอบประวัติซื้อขายของสาขา

```sql
SELECT
  b.BranchID,
  b.BranchName,
  COUNT(DISTINCT h.purchase_id) as total_purchases,
  COUNT(DISTINCT t.transfer_id) as total_transfers,
  COUNT(DISTINCT s.sell_id) as total_sales
FROM branches b
LEFT JOIN sp_purchase h ON b.BranchID = h.branch_id
LEFT JOIN st_transfer_branch t ON (b.BranchID = t.from_branch_id OR b.BranchID = t.to_branch_id)
LEFT JOIN sl_sell s ON b.BranchID = s.customer_id
GROUP BY b.BranchID, b.BranchName
ORDER BY b.BranchID;
```

### Query 7: ตรวจสอบการเปลี่ยนแปลงของสาขา

```sql
SELECT
  d.department_id,
  d.department_name,
  COUNT(DISTINCT acc.AccID) as total_employees,
  GROUP_CONCAT(DISTINCT acc.AccUser) as employees
FROM departments d
LEFT JOIN ac_account acc ON d.department_id = acc.DepID
GROUP BY d.department_id, d.department_name;
```

---

## Notes (หมายเหตุ)

### Naming Conventions (การตั้งชื่อ)
- Tables: `{prefix}_{table_name}` (เช่น pd_products, st_warehouse, sp_purchase)
- Primary Key: `{table_name}_id` หรือ `ID` (เช่น product_id, stock_id)
- Foreign Key: `{related_table}_id` (เช่น branch_id, product_id)
- Status columns: `status`, `is_active`, `OnOff`

### Prefixes Used (接頭辞)
| Prefix | Module | Description |
|---|---|---|
| `ac_` | Accounts | บัญชีและสิทธิ์ |
| `br_` / `cp_` / `dp_` | Organization | องค์กร (branches/companys/departments) |
| `pd_` | Products | สินค้า |
| `st_` | Stock | คลังสินค้า |
| `sp_` | Spare Parts | อะไหล่ |
| `isr_` | Insurance | ประกันภัย |
| `pm_` | Premiums | เบี้ย |
| `sl_` | Sell | ขาย |

### Common Patterns (รูปแบบทั่วไป)
1. **Header-Items Pattern**: Documents with header + detail items (เช่น sp_purchase + sp_purchase_items)
2. **Status-Based**: Many tables have status field to track document lifecycle
3. **FK to External**: Some foreign keys point to tables outside current schema (supplier, customer, province)
4. **Audit Columns**: created_at, updated_at, created_by timestamps on documents
5. **Branch Isolation**: Most transactional documents are branch-based for data isolation

### Index Recommendations (ข้อเสนอ Index)
- FK columns: All FK columns should be indexed for join performance
- Status: `(status)` index on document tables
- Date Range: `(created_date, status)` for report queries
- Unique Constraints: purchase_no, product_id, branch_id combinations

### Performance Considerations (พิจารณาประสิทธิภาพ)
- Use pagination on `*_items` tables (large volumes)
- Archive old document records quarterly
- Add created_date indexes for date-range queries
- Consider materialized views for complex reporting
