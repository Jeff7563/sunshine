/** 
 * API Specification Document (Standard RESTful API)
 * Module: Stock Management (ระบบจัดการรถจักรยานยนต์และสินค้าหลัก)
 * Version: 1.0.0
 * Base URL: /api/v1
 */

# 📦 API Endpoints สำหรับระบบ Stock (Standard Specification)

---

## 1. กลุ่มงานนำเข้าและรับสินค้า (Inbound)

### 1.1 งานรับรถ/สินค้าเข้าสต็อก (Stock Receive)

**1. ดึงรายการประวัติการรับสินค้า (List)**
- **Endpoint:** `GET /stock/receives`
- **Query Parameters:**
  - `page` (number): หน้าที่ต้องการ (Default: 1)
  - `limit` (number): จำนวนต่อหน้า (Default: 20)
  - `search` (string): ค้นหาตามเลขที่อ้างอิง
  - `branch_id` (number): รหัสสาขา
  - `status` (string): `pending`, `received`, `cancelled`
- **Response (200 OK):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": 1,
        "receive_id": "RCV-2024-0001",
        "receive_date": "2024-05-10",
        "branch_name": "สาขาเชียงใหม่",
        "supplier_id": "SUP-001",
        "status": "received"
      }
    ],
    "meta": { "total": 100, "page": 1, "last_page": 5 }
  }
  ```

**2. ดึงรายละเอียดใบรับรถ (Get by ID)**
- **Endpoint:** `GET /stock/receives/:id`
- **Response (200 OK):** ส่งคืน `StockReceiveItem` เต็มรูปแบบ (รวม `vehicles[]`)

**3. สร้างใบรับรถใหม่ (Create)**
- **Endpoint:** `POST /stock/receives`
- **Request Body (JSON):**
  ```json
  {
    "receive_id": "RCV-2024-0002",
    "receive_date": "2024-05-16",
    "branch_id": 1,
    "supplier_id": "SUP-001",
    "warehouse_id": 2,
    "status": "pending",
    "vehicles": [
      {
        "chassis_no": "VIN123456789",
        "engine_no": "ENG987654321",
        "brand": "Honda",
        "model_desc": "Wave 110i",
        "color": "Red-Black",
        "sale_price_vat": 45000
      }
    ]
  }
  ```
- **Response:** `201 Created`

**4. แก้ไขใบรับรถ (Update)**
- **Endpoint:** `PUT /stock/receives/:id`
- **Request Body:** รูปแบบเดียวกับ POST (รับเฉพาะฟิลด์ที่เปลี่ยน)
- **Response:** `200 OK`

**5. ยกเลิกใบรับรถ (Void/Delete)**
- **Endpoint:** `DELETE /stock/receives/:id`
- **Response:** `204 No Content` หรือ `200 OK` พร้อม message ยืนยันการยกเลิก

---

## 2. กลุ่มงานเคลื่อนย้าย (Movement)

### 2.1 งานโอนย้ายรถระหว่างคลัง/สาขา (Stock Transfer)

**1. ดึงรายการโอนย้ายทั้งหมด (List)**
- **Endpoint:** `GET /stock/transfers`
- **Query Parameters:** `?status=pending|approved|completed`, `?transfer_type=branch|warehouse`

**2. สร้างใบโอนย้ายใหม่ (Create)**
- **Endpoint:** `POST /stock/transfers`
- **Request Body:**
  ```json
  {
    "transfer_date": "2024-05-15",
    "transfer_type": "branch",
    "from_branch_id": 1,
    "to_branch_id": 2,
    "from_warehouse_id": 1,
    "to_warehouse_id": 3,
    "transfer_staff_id": "EMP-001",
    "vehicles": [
      {
        "chassis_no": "VIN123456789",
        "brand": "Honda",
        "model_name": "Wave 110i"
      }
    ]
  }
  ```
- **Response:** `201 Created`

**3. Action: ยืนยันการอนุมัติ (Approve)**
- **Endpoint:** `POST /stock/transfers/:id/approve`
- **Request Body:**
  ```json
  {
    "approved_by": "EMP-999",
    "vehicles": [
      { "chassis_no": "VIN123456789", "approved_status": "Approved" }
    ]
  }
  ```
- **Response:** `200 OK` (สถานะเปลี่ยนเป็น `approved`)

**4. Action: ยืนยันรับรถปลายทาง (Receive)**
- **Endpoint:** `POST /stock/transfers/:id/receive`
- **Request Body:**
  ```json
  {
    "receiver_staff_id": "EMP-002",
    "receive_date": "2024-05-16"
  }
  ```
- **Response:** `200 OK` (สถานะเปลี่ยนเป็น `completed`)

---

## 3. กลุ่มงานตรวจสอบและรายงาน (Tracking & Reporting)

### 3.1 ค้นหาประวัติรถ (Stock Inquiry)
- **Endpoint:** `GET /stock/items`
- **Query Params:** `?chassis_no=VIN123`, `?engine_no=ENG123`, `?branch_id=1`
- **Response (200 OK):**
  ```json
  {
    "data": [
      {
        "id": 1,
        "item_code": "MC-H-001",
        "chassis_no": "JF4SD54A234500001",
        "status": "in_stock",
        "warehouse_name": "คลังหลัก"
      }
    ]
  }
  ```

### 3.2 รายงาน (Report Generation)
- **Endpoints:**
  - `GET /stock/reports/inventory`
  - `GET /stock/reports/receive`
  - `GET /stock/reports/transfer`
  - `GET /stock/reports/in-transit`
- **Query Params:** `?start_date=2024-01-01&end_date=2024-05-31&branch_id=1`

---

## 4. กลุ่มงานพิเศษและต้นทุน (Specialized Operations)

### 4.1 จัดการต้นทุนรถ (Stock Cost)
- **Create Cost:** `POST /stock/costs`
  - **Payload:** ต้องแนบ `receive_ref_no`, `supplier_id`, `amount_before_tax`, `vat_rate` และ `vehicles`
- **Update Cost:** `PUT /stock/costs/:id`

### 4.2 งานส่งซ่อม (Stock Repair)
- **Create Repair:** `POST /stock/repairs`
  - **Payload:** `chassis_no`, `symptom`, `mechanic_name`
- **Update Status:** `PUT /stock/repairs/:id/status` (หรือใช้ `PUT /stock/repairs/:id`)

### 4.3 เรียกรถคืน สนญ. (Stock Recall)
- **Create Recall:** `POST /stock/recalls`
- **Admin Action:** `POST /stock/clear-all-transactions` (ห้ามใช้บน Production)

---

## 📌 สรุป Lookup API พื้นฐานที่เชื่อมโยง (Shared Dependencies)
- `GET /master/branches` : ดึงสาขา
- `GET /master/warehouses?branch_id=1` : ดึงคลังสินค้าตามสาขา
- `GET /master/suppliers` : ดึงเจ้าหนี้/ผู้จำหน่าย
- `GET /master/employees` : ดึงพนักงาน
- `GET /master/models` : ดึงรุ่นรถ
- `GET /master/colors` : ดึงสีรถ

> **Note for Backend Developer:** 
> - ทุุก API Endpoint ควรคืนค่ารูปแบบ JSON ห่อหุ้มด้วย `{ status, message, data }`
> - การระบุสิทธิ์ควรส่งแบบ **Bearer Token** ใน HTTP Header (`Authorization: Bearer <token>`)
> - Status Codes: `200 OK`, `201 Created`, `400 Bad Request` (กรณีฟอร์มข้อมูลผิดพลาด), `401 Unauthorized`, `404 Not Found` (กรณีไม่พบ ID)
> - **Mock Data Architecture:** โครงสร้างข้อมูลจำลองทั้งหมดถูกรวบรวมไว้ที่ `frontend/src/mocks/stock_mocks.ts` (Central Mock) ซึ่ง Frontend ใช้ทำงานอยู่ปัจจุบัน โครงสร้าง API จริงควรสอดคล้องกับ Data Shape ในไฟล์ดังกล่าว
