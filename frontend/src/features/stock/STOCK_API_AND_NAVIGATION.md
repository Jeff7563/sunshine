# โครงสร้าง Part และหน้าเว็บของระบบ Stock (Frontend)

เอกสารสำหรับทีม Backend เพื่อใช้ประกอบการวางโครงสร้าง API และจัดกลุ่มการทำงานตาม **"Part"** ของหน้าเว็บในโมดูล Stock

---

### **หน้า Stock หลัก**
- /stock/receive — รับสินค้าเข้าสต็อก (หน้า Default เมื่อเข้า /stock)

### **หมวด pd (Product) - จัดการตัวรถ รับเข้า และต้นทุน**
- /stock/receive — รับสินค้าเข้าสต็อก
- /stock/receive/tax-invoice — ใบกำกับภาษีย้อนหลัง
- /stock/cost — บันทึกต้นทุนสินค้ารับ
- /stock/vehicle/detail — แก้ไขข้อมูลรถ
- /stock/vehicle/chassis — แก้ไขเลขตัวถัง

### **หมวด st (Stock/Standard) - จัดการสต็อก งานซ่อม และรายงาน**
- /stock/repair — บันทึกต้นทุนค่าซ่อมรถ
- /stock/repair/history — ประวัติการซ่อม
- /stock/inquiry — สอบถามสต็อก (Redirect ไปที่โมดูล Inquiry: /inquiry-dashboard)

**รายงาน Stock**
- /stock/report — ศูนย์รวมรายงานสต็อกทั้งหมด (Hub)
- /stock/report/receive-summary — รายงานสรุปการรับ
- /stock/report/cancel-log — ประวัติการยกเลิก
*(หมายเหตุ: รายงานอื่นๆ จะอยู่ภายใต้ /stock/report/... ทั้งหมด)*

### **หมวด tf (Transfer) - โอนย้ายข้ามสาขา/คลัง และเรียกคืน**
- /stock/transfer — การโอนย้ายสต็อก (หน้า Dashboard หลัก)
- /stock/transfer/warehouse — โอนย้ายระหว่างคลัง
- /stock/transfer/receiving — รับรถโอนเข้าคลัง
- /stock/transfer/approval — อนุมัติการโอนย้าย
- /stock/transfer/history — ประวัติการโอน
- /stock/transfer/import — นำเข้าใบโอน (Import)
- /stock/recall — เรียกคืนรถกลับ สนญ.

---

### **โครงสร้างข้อมูลอ้างอิงจาก Module อื่น**
*(ข้อมูลเหล่านี้ดึงมาจาก Parameters Backend ไม่ต้องทำ API ใหม่ฝั่ง Stock)*
- **สาขา (Branches):** ดึงจาก `parameters/setup-organization/branch`
- **คลังสินค้า (Warehouses):** ดึงจาก `parameters/setup-organization/warehouse`
- **ยี่ห้อ/รุ่น/สี (Product):** ดึงจาก `parameters/setup-product`
- **พนักงาน (Employee):** ดึงจาก `parameters/setup-organization/employees`
