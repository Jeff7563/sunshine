# Sunshine — Stock Module: API Reference & Page Navigation Map

> **เอกสารสำหรับ Backend Team**  
> สรุปจาก Frontend codebase (`frontend/src/features/stock`) ณ วันที่สำรวจ  
> Base URL: ตาม `API_URL` ใน `@/regionAPI` (Axios instance: `@/features/stock/services/stockApiBase.ts`)

---

## สารบัญ

1. [ภาพรวมโครงสร้าง Stock](#1-ภาพรวมโครงสร้าง-stock)
2. [สรุป API ทั้งหมด (GET / POST / PUT / DELETE)](#2-สรุป-api-ทั้งหมด)
3. [รายละเอียด API แยกตาม Part (ไฟล์ Service)](#3-รายละเอียด-api-แยกตาม-part)
4. [แผนผัง Route / Menu ภายใน Stock](#4-แผนผัง-route--menu-ภายใน-stock)
5. [ความเชื่อมโยงข้าม Module](#5-ความเชื่อมโยงข้าม-module)
6. [Flow ธุรกิจหลัก (ลำดับการใช้งาน)](#6-flow-ธุรกิจหลัก)
7. [หมายเหตุสำหรับ Backend](#7-หมายเหตุสำหรับ-backend)

---

## 1. ภาพรวมโครงสร้าง Stock

โฟลเดอร์หลัก: `frontend/src/features/stock/`

| Part (โฟลเดอร์) | ชื่อเมนู | Path หลัก | บทบาท |
|-----------------|----------|-----------|--------|
| — | สอบถามสต็อก | `/stock/inquiry` | Redirect ไป Inquiry module (ไม่มีโฟลเดอร์ใน stock แล้ว) |
| `pd/stock-receive` | รับสินค้าเข้าสต็อก | `/stock/receive` | รับรถเข้าสต็อก, ใบกำกับภาษีย้อนหลัง |
| `pd/stock-cost` | บันทึกต้นทุนสินค้ารับ | `/stock/cost` | บันทึกต้นทุนหลังรับรถ |
| `st/stock-repair` | บันทึกต้นทุนค่าซ่อมรถ | `/stock/repair` | ส่งซ่อม / ต้นทุนซ่อม |
| `tf/stock-transfer` | การโอนย้ายสต็อก | `/stock/transfer` | โอนระหว่างสาขา/คลัง, อนุมัติ, รับโอน |
| `tf/stock-recall` | เรียกคืนรถ | `/stock/recall` | เรียกคืนรถกลับ HQ |
| `st/stock-report` | รายงาน | `/stock/report` | รายงานสรุป/Excel |
| `extras` | เพิ่มเติม | `/stock/extras` | แก้ไขข้อมูลรถ, ลิงก์รายงานยกเลิก |
| `services/vehicleApi` | (ใช้ร่วมกัน) | — | Master รถจักรยานยนต์ |
| — | สอบถามสต็อก | `/stock/inquiry` | Redirect ไป Inquiry module (ไม่มีโฟลเดอร์ใน stock แล้ว) |

Layout & Routes: `layout/StockLayout.tsx`, `routes/appRoutes.tsx`

---

## 2. สรุป API ทั้งหมด

### ตารางรวม Endpoint

| Method | Endpoint | Part / ไฟล์ Service | หน้าที่ใช้งานหลัก |
|--------|----------|---------------------|------------------|
| **GET** | `/stock/receives` | `pd/stock-receive/services/receiveApi.ts` | รายการใบรับรถ |
| **GET** | `/stock/receives/:id` | `receiveApi.ts` | รายละเอียดใบรับรถ |
| **POST** | `/stock/receives` | `receiveApi.ts` | สร้างใบรับรถ |
| **PUT** | `/stock/receives/:id` | `receiveApi.ts` | แก้ไขใบรับรถ |
| **DELETE** | `/stock/receives/:id` | `receiveApi.ts` | ลบใบรับรถ |
| **GET** | `/stock/costs` | `pd/stock-cost/services/costApi.ts` | รายการต้นทุน |
| **POST** | `/stock/costs` | `costApi.ts` | สร้างต้นทุน |
| **PUT** | `/stock/costs/:id` | `costApi.ts` | แก้ไขต้นทุน |
| **DELETE** | `/stock/costs/:id` | `costApi.ts` | ลบต้นทุน |
| **GET** | `/stock/repairs` | `st/stock-repair/services/repairApi.ts` | รายการซ่อม |
| **POST** | `/stock/repairs` | `repairApi.ts` | สร้างใบซ่อม |
| **PUT** | `/stock/repairs/:id` | `repairApi.ts` | แก้ไขใบซ่อม |
| **DELETE** | `/stock/repairs/:id` | `repairApi.ts` | ลบใบซ่อม |
| **GET** | `/stock/transfers` | `tf/stock-transfer/services/transferApi.ts` | รายการโอน (query: `status`) |
| **GET** | `/stock/transfers/pending-approvals` | `transferApi.ts` | รายการรออนุมัติ |
| **POST** | `/stock/transfers` | `transferApi.ts` | สร้างใบโอน |
| **PUT** | `/stock/transfers/:id` | `transferApi.ts` | แก้ไขใบโอน |
| **POST** | `/stock/transfers/:id/approve` | `transferApi.ts` | อนุมัติโอน |
| **POST** | `/stock/transfers/:id/receive` | `transferApi.ts` | รับรถโอนเข้าคลัง |
| **DELETE** | `/stock/transfers/:id` | `transferApi.ts` | ลบ/ยกเลิกใบโอน |
| **GET** | `/stock/recalls` | `tf/stock-recall/services/recallApi.ts` | รายการเรียกคืน |
| **POST** | `/stock/recalls` | `recallApi.ts` | สร้างใบเรียกคืน |
| **PUT** | `/stock/recalls/:id` | `recallApi.ts` | แก้ไขใบเรียกคืน |
| **DELETE** | `/stock/recalls/:id` | `recallApi.ts` | ลบใบเรียกคืน |
| **POST** | `/stock/clear-all-transactions` | `recallApi.ts` | ล้างประวัติสต็อกทั้งหมด (HQ) |
| **GET** | `/stock/vehicles` | `services/vehicleApi.ts` | Master รถทั้งหมด |
| **PUT** | `/stock/vehicles/:id` | `vehicleApi.ts` | แก้ไขรถ |
| **POST** | `/stock/vehicles/bulk` | `vehicleApi.ts` | Bulk update รถ (Excel) |
| **DELETE** | `/stock/vehicles/chassis/:chassisNo` | `vehicleApi.ts` | ลบรถตามเลขตัวถัง |
| **GET** | `/stock/vehicles/available` | `sales/sales-booking/services/salesApi.ts` | ค้นหารถพร้อมขาย (Sales) |
| **GET** | `/stock/reports/inventory` | `st/stock-report/services/reportApi.ts` | รายงานคงเหลือ |
| **GET** | `/stock/reports/receive` | `reportApi.ts` | รายงานการรับ |
| **GET** | `/stock/reports/transfer` | `reportApi.ts` | รายงานการโอน |
| **GET** | `/stock/reports/in-transit` | `reportApi.ts` | รายงานระหว่างทาง |

### สรุปตาม HTTP Method

| Method | จำนวน Endpoint (unique path) | หมายเหตุ |
|--------|---------------------------|----------|
| GET | 16 | รวม query params (`status`, filters) |
| POST | 11 | รวม action endpoints (`approve`, `receive`, `bulk`, `clear-all`) |
| PUT | 7 | |
| DELETE | 7 | |

---

## 3. รายละเอียด API แยกตาม Part

### 3.1 รับสินค้า (Receive) — `pd/stock-receive`

**Service:** `frontend/src/features/stock/pd/stock-receive/services/receiveApi.ts`  
**Hook:** `hooks/useStockReceive.ts`, `hooks/useStockReceiveForm.ts`  
**Page:** `pages/StockReceivePage.tsx`, `pages/RetroactiveTaxInvoicePage.tsx`

| Method | Path | Function ใน Service | คำอธิบาย |
|--------|------|---------------------|----------|
| GET | `/stock/receives` | `getAll()` | ดึงใบรับรถทั้งหมด |
| GET | `/stock/receives/:id` | `getById(id)` | ดึงรายละเอียดตาม ID |
| POST | `/stock/receives` | `create(data)` | สร้างใบรับรถ + รายการรถ |
| PUT | `/stock/receives/:id` | `update(id, data)` | แก้ไขใบรับรถ |
| DELETE | `/stock/receives/:id` | `delete(id)` | ลบใบรับรถ |

**Response format:** `{ status, data, message }` ผ่าน `ApiResponse<T>` ใน `stockApiBase.ts`

---

### 3.2 ต้นทุน (Cost) — `pd/stock-cost`

**Service:** `frontend/src/features/stock/pd/stock-cost/services/costApi.ts`  
**Hook:** `hooks/useStockCost.ts`, `hooks/useStockCostForm.ts`  
**Page:** `pages/StockCostPage.tsx`, `pages/RepairCostPage.tsx`, `pages/CostSummaryPage.tsx`

| Method | Path | Function | คำอธิบาย |
|--------|------|----------|----------|
| GET | `/stock/costs` | `getAll()` | รายการต้นทุน |
| POST | `/stock/costs` | `create(data)` | บันทึกต้นทุนใหม่ |
| PUT | `/stock/costs/:id` | `update(id, data)` | แก้ไขต้นทุน |
| DELETE | `/stock/costs/:id` | `delete(id)` | ลบต้นทุน |

---

### 3.3 ซ่อม (Repair) — `st/stock-repair`

**Service:** `frontend/src/features/stock/st/stock-repair/services/repairApi.ts`  
**Hook:** `hooks/useStockRepair.ts`  
**Page:** `pages/StockRepairPage.tsx`, `pages/RepairHistoryPage.tsx`

| Method | Path | Function | คำอธิบาย |
|--------|------|----------|----------|
| GET | `/stock/repairs` | `getAll()` | รายการซ่อม |
| POST | `/stock/repairs` | `create(data)` | เปิดใบซ่อม |
| PUT | `/stock/repairs/:id` | `update(id, data)` | แก้ไขใบซ่อม |
| DELETE | `/stock/repairs/:id` | `delete(id)` | ลบใบซ่อม |

---

### 3.4 โอนย้าย (Transfer) — `tf/stock-transfer`

**Service:** `frontend/src/features/stock/tf/stock-transfer/services/transferApi.ts`  
**Hook:** `hooks/useStockTransfer.ts`, `hooks/useTransferForm.ts`  
**Pages:** `StockTransferPage`, `TransferWarehousePage`, `TransferReceivingPage`, `TransferApprovalPage`, `TransferHistoryPage`, `TransferImportPage`, รายงานโอน

| Method | Path | Function | คำอธิบาย |
|--------|------|----------|----------|
| GET | `/stock/transfers` | `getAll(status?)` | รายการโอน (filter `status`) |
| GET | `/stock/transfers/pending-approvals` | `getPendingApprovals()` | รออนุมัติ |
| POST | `/stock/transfers` | `create(data)` | สร้างใบโอน |
| PUT | `/stock/transfers/:id` | `update(id, data)` | แก้ไขใบโอน |
| POST | `/stock/transfers/:id/approve` | `approve(id, data)` | อนุมัติ |
| POST | `/stock/transfers/:id/receive` | `receive(id, data)` | รับรถโอน |
| DELETE | `/stock/transfers/:id` | `delete(id)` | ลบใบโอน |

---

### 3.5 เรียกคืน (Recall) — `tf/stock-recall`

**Service:** `frontend/src/features/stock/tf/stock-recall/services/recallApi.ts`  
**Hook:** `hooks/useStockRecall.ts`  
**Page:** `pages/RecallHQPage.tsx`

| Method | Path | Function | คำอธิบาย |
|--------|------|----------|----------|
| GET | `/stock/recalls` | `getAll()` | รายการเรียกคืน |
| POST | `/stock/recalls` | `create(data)` | สร้างใบเรียกคืน |
| PUT | `/stock/recalls/:id` | `update(id, data)` | แก้ไข |
| DELETE | `/stock/recalls/:id` | `delete(id)` | ลบ |
| POST | `/stock/clear-all-transactions` | `clearAll()` | ล้างประวัติทั้งระบบ (HQ) |

---

### 3.6 Master รถ (Vehicles) — `services`

**Service:** `frontend/src/features/stock/services/vehicleApi.ts`  
**Hook:** `hooks/useVehicleMaster.ts`  
**ใช้ใน:** รับรถ, แก้ไขรถ (`extras`), Import Excel

| Method | Path | Function | คำอธิบาย |
|--------|------|----------|----------|
| GET | `/stock/vehicles` | `getAll()` | รายการรถ master |
| PUT | `/stock/vehicles/:id` | `update(id, data)` | แก้ไขรถ |
| POST | `/stock/vehicles/bulk` | `bulkUpdate(vehicles)` | อัปเดตหลายคัน |
| DELETE | `/stock/vehicles/chassis/:chassisNo` | `delete(chassisNo)` | ลบตามเลขตัวถัง |

**เรียกจาก Sales (นอก stock feature):**

| Method | Path | ไฟล์ | คำอธิบาย |
|--------|------|------|----------|
| GET | `/stock/vehicles/available?search=` | `sales/sales-booking/services/salesApi.ts` → `searchStockVehicles()` | ค้นหารถพร้อมจอง/ขาย |

---

### 3.7 รายงาน (Reports) — `st/stock-report`

**Service:** `frontend/src/features/stock/st/stock-report/services/reportApi.ts`  
**หมายเหตุ:** บางหน้ารายงานดึงข้อมูลจาก Hook อื่นโดยตรง (client-side) ไม่ผ่าน `reportApi`

| Method | Path | Function | หน้าที่เรียก API นี้ |
|--------|------|----------|---------------------|
| GET | `/stock/reports/inventory` | `getInventory(filters)` | (พร้อมใช้ — บางหน้าใช้ `useStockReceive` แทน) |
| GET | `/stock/reports/receive` | `getReceiveSummary(filters)` | `ReportReceiveSummaryPage` |
| GET | `/stock/reports/transfer` | `getTransferSummary(filters)` | `ReportTransferWarehousePage` |
| GET | `/stock/reports/in-transit` | `getInTransit(filters)` | `ReportInTransitPage` |

---

### 3.8 สาขา & คลัง (Master องค์กร)

เดิมมี `stock-branch` และ `stock-warehouse` แต่ปัจจุบัน **ถูกลบออกแล้ว** 
เนื่องจากระบบดึงข้อมูลจาก `parameters/setup-organization` แทนทั้งหมด

---

## 4. แผนผัง Route / Menu ภายใน Stock

### 4.1 เมนูหลัก (SubNavbar)

จาก `layout/StockLayout.tsx` — Default redirect: `/stock` → `/stock/receive`

| เมนู | URL | Page Component |
|------|-----|----------------|
| รับสินค้าเข้าสต็อก | `/stock/receive` | `StockReceivePage` |
| บันทึกต้นทุนสินค้ารับ | `/stock/cost` | `StockCostPage` |
| บันทึกต้นทุนค่าซ่อมรถ | `/stock/repair` | `StockRepairPage` |
| การโอนย้ายสต็อก | `/stock/transfer` | `StockTransferPage` |
| เรียกคืนรถ | `/stock/recall` | `RecallHQPage` |
| รายงาน | `/stock/report` | `StockReportHubPage` |
| เพิ่มเติม | `/stock/extras` | `StockExtrasDashboard` |

### 4.2 Route ย่อยทั้งหมด (`appRoutes.tsx`)

```
/stock
├── /receive                          → StockReceivePage
├── /receive/tax-invoice              → RetroactiveTaxInvoicePage
├── /cost                             → StockCostPage
├── /repair                           → StockRepairPage
├── /repair/history                   → RepairHistoryPage
├── /transfer                         → StockTransferPage
├── /transfer/warehouse               → TransferWarehousePage
├── /transfer/receiving               → TransferReceivingPage
├── /transfer/history                 → TransferHistoryPage
├── /transfer/import                  → TransferImportPage
├── /transfer/approval                → TransferApprovalPage
├── /vehicle-edit/detail              → VehicleEditDetailPage
├── /vehicle-edit/chassis             → VehicleEditChassisPage
├── /recall                           → RecallHQPage
├── /report                           → StockReportHubPage (Hub)
├── /report/receive-summary           → ReportReceiveSummaryPage
├── /report/receive-cost              → ReportReceiveCostPage
├── /report/receive-excel             → ReportReceiveExcelPage
├── /report/inventory                 → ReportInventoryPage
├── /report/inventory-excel           → ReportInventoryExcelPage
├── /report/receive-transfer          → ReportReceiveTransferPage
├── /report/transfer-warehouse        → ReportTransferWarehousePage
├── /report/in-transit                → ReportInTransitPage
├── /report/transfer-chassis          → ReportTransferByChassisPage
├── /report/transfer-excel            → ReportTransferExcelPage
├── /report/transfer-check            → TransferReportCheckPage
├── /report/transfer-account          → TransferReportAccountPage
├── /report/cancel-log                → ReportCancelLogPage
├── /extras                           → StockExtrasDashboard
└── /extras/cancel-log                → ReportCancelLogPage (ซ้ำ path รายงาน)
```

### 4.3 การเชื่อมโยงภายใน Stock (Navigation)

```mermaid
flowchart TB
  subgraph receive["รับสินค้า /stock/receive"]
    R1[StockReceivePage]
    R2["/receive/tax-invoice<br/>RetroactiveTaxInvoicePage"]
    R1 -. modal/route .-> R2
  end

  subgraph cost["ต้นทุน /stock/cost"]
    C1[StockCostPage]
    C1 -->|อ้างอิงใบรับ| receive
  end

  subgraph transfer["โอนย้าย /stock/transfer"]
    T0[StockTransferPage Hub]
    T1["/transfer/warehouse"]
    T2["/transfer/approval"]
    T3["/transfer/receiving"]
    T4["/transfer/history"]
    T5["/transfer/import"]
    T0 --> T1 & T2 & T3
  end

  subgraph report["รายงาน /stock/report"]
    RH[StockReportHubPage]
    RH --> RPT1[receive-* reports]
    RH --> RPT2[inventory-*]
    RH --> RPT3[transfer-*]
    RH --> RPT4[cancel-log]
  end

  subgraph extras["เพิ่มเติม /stock/extras"]
    EX[StockExtrasDashboard]
    EX --> VE1["/vehicle-edit/detail"]
    EX --> VE2["/vehicle-edit/chassis"]
    EX --> RPT4
  end

  receive --> cost
  receive --> transfer
  transfer --> report
  receive --> report
```

| จาก (Stock) | ไป (Stock) | วิธีเชื่อม | เหตุผล |
|-------------|------------|-----------|--------|
| `/stock/receive` | `/stock/receive/tax-invoice` | Route / Modal ย้อนหลังใบกำกับ | ออกใบกำกับภาษีย้อนหลัง |
| `/stock/receive` | `/stock/cost` | Data flow (`useStockReceive` ใน cost form) | อ้างอิงเลขที่รับเข้าตอนบันทึกต้นทุน |
| `/stock/receive` | `/stock/report/*` | Hook `useStockReceive` ในรายงาน | สรุป/Excel จากข้อมูลรับ |
| `/stock/transfer` | `/stock/transfer/warehouse` | `navigate()` จาก Dashboard | โอนคลัง-คลัง |
| `/stock/transfer` | `/stock/transfer/approval` | `navigate()` | อนุมัติโอน |
| `/stock/transfer` | `/stock/transfer/receiving` | `navigate()` | รับรถโอน |
| `/stock/transfer/*` | `/stock/transfer` | ปุ่ม Back | กลับ Hub โอน |
| `/stock/report` | `/stock/report/*` | Link จาก Hub | รายงานย่อย |
| `/stock/report/*` | `/stock/report` | ปุ่ม Back | กลับศูนย์รายงาน |
| `/stock/extras` | `/stock/vehicle-edit/*` | Card navigate | แก้ไขข้อมูลรถ |
| `/stock/extras` | `/stock/report/cancel-log` | Card navigate | ประวัติยกเลิก |

---

## 5. ความเชื่อมโยงข้าม Module

### 5.1 Stock ↔ Parameters (ตั้งค่าระบบ)

Stock **ไม่เรียก API แยกของ Parameters** ส่วนใหญ่ — ใช้ **Hooks ฝั่ง Parameters** ดึง master data

| Stock หน้า/ส่วน | Parameters ที่เชื่อม | Path Parameters (เมนู) | ข้อมูลที่ใช้ |
|-----------------|----------------------|------------------------|-------------|
| รับรถ, ต้นทุน, โอน, ซ่อม, เรียกคืน, รายงาน | `useSetupBranch` | `/parameters/setup-organization/branch` | สาขา |
| รับรถ, โอน, รายงาน | `useSetupWarehouse` | `/parameters/setup-organization/warehouse` | คลัง |
| รับรถ, แก้ไขรถ, รายงาน | `useSetupProduct` | `/parameters/setup-product/*` | ยี่ห้อ/รุ่น/สี |
| รับรถ, ต้นทุน, โอน, ซ่อม, เรียกคืน | `useDocumentGenerator` | `/parameters/setup-number` | เลขที่เอกสารอัตโนมัติ |
| ซ่อม, ต้นทุนซ่อม, เรียกคืน, แก้ไขรถ | `useEmployee` | `/parameters/setup-organization/employees` | พนักงาน |
| ยกเลิกเอกสาร (VoidModal) | `useRejectionReason` | `/parameters/setup-rejection-reasons` | เหตุผลการยกเลิก |
| เจ้าหนี้ในใบรับ | (Mock/UI) `MOCK_CREDITORS` | `/parameters/setup-company/creditor-profiles` *(แนะนำเชื่อม API จริง)* | รหัสเจ้าหนี้ |

---

### 5.2 Stock ↔ Sales (งานขาย)

| ทิศทาง | รายละเอียด |
|--------|------------|
| Sales → Stock API | `GET /stock/vehicles/available` ใน `sales-booking/services/salesApi.ts` — ค้นหารถจากสต็อกตอนจอง |
| Sales → Stock UI | Reuse `stock/components` (LookupModal, SearchBar, Pagination, PageHeader), `stock/utils/formatDate`, `stock/hooks/usePagination` |
| Stock → Sales | ไม่มี navigate โดยตรง — รถที่รับเข้าสต็อกจะถูก Sales ดึงผ่าน `/stock/vehicles/available` |

| Sales หน้า | Stock ที่เกี่ยวข้อง |
|------------|-------------------|
| `/sales/booking` | ค้นหารถ (`searchStockVehicles`), UI components |
| `/sales/order`, `/sales/finance`, `/sales/installment/*` | UI components จาก stock |
| `/sales/report/*` | `excelUtils`, `usePagination` จาก stock |

---

### 5.3 Stock ↔ Premiums (ของแถม/อะไหล่)

| ทิศทาง | รายละเอียด |
|--------|------------|
| Premiums → Stock | Import **Types** จาก `stock/tf/stock-transfer/types` (`TransferVehicle`, `StockTransferFormData`) ในโอนของแถม |
| Premiums → Stock UI | `stock/components` (SummaryCard, SearchBar, StickyFormHeader, DashboardMainTable ฯลฯ) |
| Stock → Premiums | ไม่มี route/API โดยตรง — คนละสต็อก (รถ vs ของแถม) แต่ใช้ pattern โอนย้ายเดียวกัน |

| Premiums หน้า | Stock ที่เกี่ยวข้อง |
|---------------|-------------------|
| `/premiums/transfer/*` | Types โอนย้ายจาก `stock/tf/stock-transfer` |
| `/premiums/gift-spare/stock` | ชื่อ "stock" แต่เป็นโมดูล premiums แยก — ไม่ใช้ `/stock/*` API |

---

### 5.4 Stock ↔ Inquiry (สอบถามข้อมูล)

| ทิศทาง | รายละเอียด |
|--------|------------|
| ข้อมูลรับรถ | Inquiry บางหน้าอ้างอิงข้อมูลรับรถในเชิง business แต่ route แยก `/inquiry/vehicle-stock` ฯลฯ |

| Inquiry URL | ความสัมพันธ์กับ Stock |
|-------------|----------------------|
| `/inquiry` | สอบถามตามเงื่อนไข — อ่านสถานะรถในสต็อก |
| `/inquiry/by-receiving-date` | อ้างอิงวันรับจากใบรับ |
| `/inquiry/stock-on-date` | สต็อกคงเหลือ ณ วันที่ |
| `/inquiry/vehicle-stock` | สอบถามสต็อกรถ |
| `/inquiry/sellable-stock` | รถพร้อมขาย (เชื่อม Sales/Stock status) |
| `/inquiry/in-transit` | รถระหว่างโอน (เชื่อม Transfer) |

---

### 5.5 แผนภาพข้าม Module (สรุป)

```mermaid
flowchart LR
  PARAM["Parameters<br/>/parameters/*"]
  STOCK["Stock<br/>/stock/*"]
  SALES["Sales<br/>/sales/*"]
  PREM["Premiums<br/>/premiums/*"]
  INQ["Inquiry<br/>/inquiry/*"]

  PARAM -->|"branch, warehouse,<br/>product, doc no,<br/>employee, reject reason"| STOCK
  STOCK -->|"vehicles/available"| SALES
  STOCK -->|"transfer types"| PREM
```

---

## 6. Flow ธุรกิจหลัก

ลำดับการทำงานที่ Frontend ออกแบบไว้:

```
1. ตั้งค่า Master (Parameters)
   สาขา, คลัง, ยี่ห้อ/รุ่น/สี, เลขที่เอกสาร, เจ้าหนี้, พนักงาน
        ↓
2. รับรถเข้าสต็อก (POST /stock/receives + vehicles)
        ↓
3. บันทึกต้นทุน (POST /stock/costs) — อ้างอิงใบรับ
        ↓
4. [Optional] ส่งซ่อม (POST /stock/repairs)
        ↓
5. โอนย้าย (POST /stock/transfers → approve → receive)
        ↓
6. Sales จองรถ (GET /stock/vehicles/available)
        ↓
7. รายงาน / Inquiry ตรวจสอบยอด
```

**การยกเลิกเอกสาร:** ใช้ `VoidModal` + เหตุผลจาก Parameters — บันทึก audit ใน `stock/utils/auditLogger.ts` (ฝั่ง client)

---

## 7. หมายเหตุสำหรับ Backend

### Response Format ที่ Frontend คาดหวัง

```json
{
  "status": "success",
  "data": { },
  "message": null
}
```

### Endpoint ที่มีใน Frontend แต่ยังไม่ครบใน `moduleConfigs.ts`

- `GET /stock/receives/:id`
- `GET /stock/transfers/pending-approvals`
- `PUT /stock/transfers/:id`
- `POST /stock/transfers/:id/approve`
- `POST /stock/transfers/:id/receive`
- `POST /stock/recalls` (moduleConfigs มีแค่ PUT)
- `POST /stock/clear-all-transactions` (configs เขียน `/stock/recalls/clear-all` — **path จริงในโค้ดคือ `/stock/clear-all-transactions`**)
- `GET/PUT/DELETE /stock/vehicles/*`
- `GET /stock/vehicles/available`
- `GET /stock/branches`, `/stock/warehouses` (ถูกย้ายไปจัดการใน Parameters ทั้งหมด)

### Dev Mode

- `VITE_USE_UI_DATA=true` → บาง Hook ใช้ Mock จาก `@/mocks/stockData` แทน API จริง
- `bypass.ts` → Mock auth/menus สำหรับ dev

### ไฟล์อ้างอิงเพิ่มเติม

| ไฟล์ | เนื้อหา |
|------|---------|
| `frontend/src/routes/appRoutes.tsx` | Route definitions |
| `frontend/src/features/stock/layout/StockLayout.tsx` | เมนูหลัก Stock |
| `frontend/src/features/system-monitor/configs/moduleConfigs.ts` | รายการ API บางส่วน (อาจไม่ครบ) |
| `DESIGN.md` | สถาปัตยกรรม Frontend โดยรวม |

---

**Document version:** 1.0  
**Generated for:** Backend API contract & cross-module integration review
