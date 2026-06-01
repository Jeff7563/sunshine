# โครงสร้าง Route และหน้าเว็บของระบบ Stock (Frontend)

เอกสารอ้างอิงรายชื่อหน้าเว็บทั้งหมดของโมดูล Stock (จัดเรียงตามรูปแบบที่ใช้งานจริง)

---

### **หน้า Stock หลัก**
- `/stock` — หน้าแรกของโมดูลสต็อก (ระบบจะ Redirect ไปที่ `/stock/receive` อัตโนมัติ)

### **หมวดจัดการตัวรถ รับเข้า และต้นทุน (pd - Product)**
- `/stock/receive` — รับสินค้าเข้าสต็อก
- `/stock/receive/tax-invoice` — ใบกำกับภาษีย้อนหลัง
- `/stock/cost` — บันทึกต้นทุนสินค้ารับ
- `/stock/vehicle-edit/detail` — แก้ไขข้อมูลรถ
- `/stock/vehicle-edit/chassis` — แก้ไขเลขตัวถัง

### **หมวดจัดการสต็อก งานซ่อม และสถานะ (st - Stock/Standard)**
- `/stock/repair` — บันทึกต้นทุนค่าซ่อมรถ
- `/stock/repair/history` — ประวัติการซ่อม
- `/stock/inquiry` — สอบถามสต็อก (ลิงก์นี้จะ Redirect ข้ามไปที่ระบบ Inquiry Dashboard)

### **รายงาน Stock (Reports)**
- `/stock/report` — หน้าศูนย์รวมรายงานสต็อกทั้งหมด (Hub)
- `/stock/report/transfer-check` — รายงานตรวจสอบการโอน
- `/stock/report/transfer-account` — รายงานโอนย้าย (บัญชี)
- `/stock/report/receive-transfer` — รายงานรับรถโอน
- `/stock/report/transfer-chassis` — รายงานโอนย้ายรายคัน (เลขตัวถัง)
- `/stock/report/transfer-warehouse` — รายงานโอนย้ายระหว่างคลัง
- `/stock/report/in-transit` — รายงานสินค้าระหว่างทาง
- `/stock/report/receive-cost` — รายงานรับเข้าและต้นทุน
- `/stock/report/inventory` — รายงานสินค้าคงเหลือ
- `/stock/report/inventory-excel` — รายงานสินค้าคงเหลือ (ดาวน์โหลด Excel)
- `/stock/report/receive-summary` — รายงานสรุปการรับรถ
- `/stock/report/receive-excel` — รายงานสรุปการรับรถ (ดาวน์โหลด Excel)
- `/stock/report/transfer-excel` — รายงานการโอนย้าย (ดาวน์โหลด Excel)
- `/stock/report/cancel-log` — รายงานประวัติการยกเลิกเอกสาร

### **หมวดการโอนย้ายข้ามสาขา/คลัง และเรียกคืน (tf - Transfer)**
- `/stock/transfer` — หน้าจัดการการโอนย้ายสต็อก (Dashboard หลัก)
- `/stock/transfer/warehouse` — ทำรายการโอนย้ายระหว่างคลัง
- `/stock/transfer/receiving` — ทำรายการรับรถโอนเข้าคลัง
- `/stock/transfer/history` — ประวัติการโอนย้าย
- `/stock/transfer/import` — นำเข้าใบโอน (Import CSV/Excel)
- `/stock/transfer/approval` — อนุมัติการโอนย้าย
- `/stock/recall` — การเรียกคืนรถกลับ สนญ.

### **หน้าสำหรับนักพัฒนา (Developer Tools / UI)**
- `/stock/design-standard-v4` — หน้า Playground สำหรับทดสอบ UI Component

---

### **โครงสร้างข้อมูลที่ใช้งานอ้างอิงจาก Module อื่น**
*(ข้อมูลเหล่านี้ดึง API มาจาก Parameters Backend ไม่จำเป็นต้องสร้าง API ใหม่ซ้ำซ้อนฝั่ง Stock)*
- **สาขา (Branches):** อ้างอิงจากระบบองค์กร (`parameters/setup-organization/branch`)
- **คลังสินค้า (Warehouses):** อ้างอิงจากระบบองค์กร (`parameters/setup-organization/warehouse`)
- **ยี่ห้อ/รุ่น/สีรถ (Product Master):** อ้างอิงจากข้อมูลสินค้า (`parameters/setup-product`)
- **พนักงาน (Employee):** อ้างอิงจากข้อมูลบุคคล (`parameters/setup-organization/employees`)
