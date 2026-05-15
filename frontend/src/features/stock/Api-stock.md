/** 
 * features/stock ทั้งหมด เพื่อเชื่อมต่อกับระบบ Stock Management (รถจักรยานยนต์และสินค้าหลัก)
 * 
 * หมวดงานบันทึกหลัก (Transactional APIs)
 * แต่ละหัวข้อในส่วนนี้มักจะต้องการ:
 * API 5 ตัวพื้นฐาน: List (ดูประวัติ), Get (ดูรายละเอียด), Create (บันทึกใหม่), Update (แก้ไข), และ Delete/Void (ยกเลิกเอกสาร)
 */

# API Endpoints สำหรับระบบ Stock

## 1. กลุ่มงานนำเข้าและรับสินค้า (Inbound)

### 1.1 โฟลเดอร์ stock-receive (งานรับรถ/สินค้าเข้าสต็อก)
หน้า List (ประวัติการรับเข้า):
- `GET /stock/receives`: ดึงรายการประวัติการรับสินค้า (รองรับ Search, Filter วันที่/สาขา/ผู้จำหน่าย)

หน้า Entry (ฟอร์มบันทึกรับ):
- `POST /stock/receives`: บันทึกข้อมูลใบรับรถใหม่ (พร้อมรายการรถ/หมายเลขตัวถัง/เครื่องยนต์)
- `GET /stock/receives/:id`: ดึงข้อมูลใบรับรถเดิมมาแก้ไขหรือดูรายละเอียด
- `PUT /stock/receives/:id`: อัปเดตข้อมูล (กรณีที่ยังอนุญาตให้แก้ไขได้ เช่น ยังไม่ปิดยอด)
- `DELETE /stock/receives/:id`: ลบหรือยกเลิกใบรับรถ (Void)

API เชื่อมต่อ (Lookups & Master Data):
- `GET /master/branches`: ดึงรายชื่อสาขา
- `GET /master/warehouses`: ดึงรายชื่อคลังสินค้าเพื่อเลือกสถานที่เก็บ
- `GET /master/suppliers`: ค้นหาผู้จำหน่าย/เจ้าหนี้
- `GET /master/models`: ดึงรายชื่อรุ่นรถ (Model)
- `GET /master/colors`: ดึงรายชื่อสีรถ (Color)
