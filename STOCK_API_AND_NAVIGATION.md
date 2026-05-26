# โครงสร้าง Part และหน้าเว็บของระบบ Stock (Frontend)

เอกสารสำหรับทีม Backend เพื่อใช้ประกอบการวางโครงสร้าง API และจัดกลุ่มการทำงานตาม **"Part"** ของหน้าเว็บในโมดูล Stock

---

## สรุปการจัดกลุ่ม (Parts)

ระบบ Stock แบ่งโครงสร้างโฟลเดอร์และหน้าเว็บออกเป็น 4 Part หลัก ได้แก่:

1. **`pd` (Product)** - หมวดที่เกี่ยวข้องกับการนำสินค้าเข้าและบันทึกมูลค่าตั้งต้น
2. **`st` (Stock/Standard)** - หมวดการจัดการหลังจากการรับสินค้า ซ่อมแซม และการออกรายงาน
3. **`tf` (Transfer)** - หมวดที่เกี่ยวกับการเคลื่อนย้ายรถข้ามสาขา/คลัง และการเรียกคืน
4. **`extras` (Extras)** - หมวดเครื่องมือเสริมและการจัดการข้อมูลพิเศษ

---

## รายละเอียดหน้าเว็บตาม Part

### 1. หมวด `pd` (Product)
หน้าเว็บที่เกี่ยวข้องกับการรับรถเข้าคลัง การบันทึกต้นทุน และการจัดการข้อมูลตัวรถ

| ชื่อเมนู / ฟังก์ชัน | โฟลเดอร์ (Part) | Route Path หลัก | หมายเหตุ |
|--------------------|----------------|-----------------|----------|
| **รับสินค้าเข้าสต็อก** | `pd/stock-receive` | `/stock/receive` | ใช้บันทึกรับรถเข้าสต็อก |
| **ใบกำกับภาษีย้อนหลัง** | `pd/stock-receive` | `/stock/receive/tax-invoice` | - |
| **บันทึกต้นทุนสินค้ารับ** | `pd/stock-cost` | `/stock/cost` | บันทึกต้นทุนหลังรับรถ |
| **แก้ไขข้อมูลรถ** | `pd/stock-vehicle` | `/stock/vehicle/detail` | - |
| **แก้ไขเลขตัวถัง** | `pd/stock-vehicle` | `/stock/vehicle/chassis` | - |

---

### 2. หมวด `st` (Stock / Standard)
หน้าเว็บที่ใช้จัดการสต็อกทั่วไป การซ่อม และสรุปรายงาน

| ชื่อเมนู / ฟังก์ชัน | โฟลเดอร์ (Part) | Route Path หลัก | หมายเหตุ |
|--------------------|----------------|-----------------|----------|
| **บันทึกต้นทุนค่าซ่อมรถ** | `st/stock-repair` | `/stock/repair` | ส่งซ่อมและบันทึกต้นทุน |
| **ประวัติการซ่อม** | `st/stock-repair` | `/stock/repair/history` | - |
| **ศูนย์รวมรายงาน (Hub)** | `st/stock-report` | `/stock/report` | หน้ารวมลิงก์รายงานทั้งหมด |
| **รายงานสรุปการรับ** | `st/stock-report` | `/stock/report/receive-summary` | ฯลฯ รวมรายงานที่ขึ้นต้นด้วย `/stock/report/...` ทั้งหมดอยู่ในโฟลเดอร์นี้ |
| **ประวัติการยกเลิก** | `st/stock-report` | `/stock/report/cancel-log` | รายงานแสดงประวัติการยกเลิกเอกสาร |
| **สอบถามสต็อก** | `st/stock-inquiry` | `/stock/inquiry` | *ปัจจุบันจะ Redirect ไปที่โมดูล Inquiry (`/inquiry-dashboard`) โดยตรง* |

---

### 3. หมวด `tf` (Transfer)
หน้าเว็บที่ใช้สำหรับการโอนย้ายสต็อกข้ามที่อยู่ และการเรียกคืนรถ

| ชื่อเมนู / ฟังก์ชัน | โฟลเดอร์ (Part) | Route Path หลัก | หมายเหตุ |
|--------------------|----------------|-----------------|----------|
| **การโอนย้ายสต็อก** | `tf/stock-transfer` | `/stock/transfer` | หน้า Dashboard โอนย้าย |
| **โอนย้ายระหว่างคลัง** | `tf/stock-transfer` | `/stock/transfer/warehouse` | - |
| **รับรถโอนเข้าคลัง** | `tf/stock-transfer` | `/stock/transfer/receiving` | - |
| **อนุมัติการโอน** | `tf/stock-transfer` | `/stock/transfer/approval` | - |
| **ประวัติการโอน** | `tf/stock-transfer` | `/stock/transfer/history` | - |
| **นำเข้าใบโอน (Import)** | `tf/stock-transfer` | `/stock/transfer/import` | - |
| **เรียกคืนรถกลับ สนญ.** | `tf/stock-recall` | `/stock/recall` | - |

---

### โครงสร้างข้อมูลที่ถูกนำไปใช้ร่วมกับ Module อื่น
*(หมายเหตุ: โฟลเดอร์เหล่านี้ถูกจัดการในโมดูลอื่นไปแล้ว ฝั่ง Stock จึงทำหน้าที่แค่ดึงข้อมูลมาแสดง)*

| ข้อมูล | แหล่งที่มาของข้อมูล (Module) |
|--------|------------------------------|
| **สาขา (Branches)** | `parameters/setup-organization/branch` |
| **คลังสินค้า (Warehouses)** | `parameters/setup-organization/warehouse` |
| **ยี่ห้อ/รุ่น/สี (Product)** | `parameters/setup-product` |
| **พนักงาน (Employee)** | `parameters/setup-organization/employees` |
...