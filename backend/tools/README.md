# Developer Tools

โฟลเดอร์นี้เก็บเครื่องมือสำหรับนักพัฒนา (Developer Tools) ที่ใช้ในการตรวจสอบและ debug

## เครื่องมือที่มี

### 1. Check Entities

ตรวจสอบรายการ entities ทั้งหมดและสถานะตารางในฐานข้อมูล

**ไฟล์:**
- `check_entities.go` - helper functions
- `check-entities.go` - main program

**วิธีใช้:**
```bash
# รันจาก tools folder
cd backend/tools
go run check-entities.go

# หรือรันจาก backend root
cd backend
go run tools/check-entities.go
```

**ผลลัพธ์:**
- ✅ รายการ entities ทั้งหมด (17 entities)
- ✅ ชื่อตารางในฐานข้อมูล
- ✅ สถานะว่าตารางไหนมีอยู่แล้ว ตารางไหนยังไม่มี

**ใช้เมื่อ:**
- 🔹 เพิ่ม entity ใหม่และต้องการตรวจสอบว่าอยู่ใน migration แล้วหรือยัง
- 🔹 ต้องการดูรายการตารางทั้งหมดในระบบ
- 🔹 Debug ปัญหา migration
- 🔹 ใน CI/CD pipeline เพื่อตรวจสอบความสมบูรณ์

## การเพิ่มเครื่องมือใหม่

1. สร้างไฟล์ใน `tools/`
2. ใช้ `package tools` สำหรับ helper functions
3. ใช้ `package main` สำหรับ executable scripts
4. อัพเดท README.md นี้
