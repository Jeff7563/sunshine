# 🎨 Dynamic Theme Color System Documentation

สำหรับทำระบบบันทึกค่าสีประจำบริษัท (Parameters Setup) และส่งต่อข้อมูลไปยัง Frontend ของระบบ Sunshine

---

## 📌 สรุปหลักการทำงาน (System Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as User / Admin
    participant AdminUI as UI: Parameter Setup
    participant DB as Database (web_setting)
    participant API as API: /api/web-setting (Login)
    participant FE as Frontend (Sunshine App)

    Admin->>AdminUI: เลือกสีบริษัท (e.g., #e11d48)
    AdminUI->>DB: บันทึกสีลงคอลัมน์ [web_setting_color]
    FE->>API: เรียกดึงข้อมูลบริษัทตอนก่อน Login / หลัง Login
    API->>FE: ส่งค่า JSON กลับมาพร้อมฟิลด์ "web_setting_color"
    Note over FE: เรียกใช้ utility applyTheme(color)
    FE->>FE: ฉีด CSS Variables 10 เฉดสีเข้า Root DOM
    FE->>FE: บันทึกค่าสีเก็บลง localStorage คีย์ [primaryColor]
```

---

## 🛠️ สิ่งที่ฝั่ง Backend & Parameter Setup ต้องเตรียม

### 1. Database Schema
ข้อมูลบริษัทในตารางการตั้งค่าแอปพลิเคชัน/บริษัท (เช่นตาราง `web_setting` หรือตารางที่เก็บข้อมูลสาขา/บริษัท) จะต้องมีคอลัมน์ดังนี้:

| Column Name | Data Type | Default Value | Description / Example |
| :--- | :--- | :--- | :--- |
| `web_setting_color` | `VARCHAR(7)` หรือ `VARCHAR(10)` | `#f97316` | รหัสสี Hex Code (เช่น `#f97316`, `#e11d48`, `#2563eb`) |

#### SQL ตัวอย่างสำหรับเพิ่มคอลัมน์ (กรณีที่ยังไม่มี):
```sql
ALTER TABLE web_setting ADD COLUMN web_setting_color VARCHAR(7) DEFAULT '#f97316';
```

---

### 2. หน้าจอการตั้งค่า (Parameters Setup UI)
* **เครื่องมือเลือกสี (Color Picker):** ในเมนูตั้งค่าบริษัท ให้ใช้คอมโพเนนต์ Color Picker หรืออินพุตสำหรับกรอกค่ารหัสสี Hex
* **ข้อกำหนดของข้อมูล (Format):** 
  * ระบบ Frontend บังคับใช้รหัสสีแบบ **Hex Code** เท่านั้น 
  * รหัสสีต้องประกอบด้วยเครื่องหมาย `#` นำหน้าตามด้วยเลขฐานสิบหก 6 หลัก เช่น `#f97316` (ห้ามใช้ชื่อสี เช่น `orange`, `blue`)
  * ตัวอย่างหน้าตั้งค่า:
    ```
    [ เลือกสีแบรนด์บริษัท ]  |█████████|  [ #F97316 ] (บันทึกเป็น string ลงฐานข้อมูล)
    ```

---

### 3. API Response Payload
ในการดึงข้อมูลตั้งค่าเว็บไซต์/สาขาบริษัท (ก่อน Login เพื่อดึงข้อมูลโลโก้และธีมสี) หรือเมื่อ Login สำเร็จ API Response ของ Backend **จะต้องแนบฟิลด์ `web_setting_color` กลับมาใน Object บริษัทเสมอ**

#### ตัวอย่าง API Response JSON (`GET /api/web-setting`):
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "web_setting_name": "บริษัท ยูเคเอช จำกัด",
      "web_setting_logo": "/assets/logo/logo-ukh.png",
      "web_setting_color": "#e11d48"
    },
    {
      "id": 2,
      "web_setting_name": "บริษัท แกรนด์ซันไชน์ จำกัด",
      "web_setting_logo": "/assets/logo/logo-grand.png",
      "web_setting_color": "#2563eb"
    }
  ]
}
```

---

## 🧪 การเชื่อมต่อในฝั่ง Frontend (How Frontend Uses It)

เมื่อ Frontend ได้รับข้อมูลจาก API ตัวแอปพลิเคชันจะอัปเดตสีทั้งระบบอัตโนมัติผ่านฟังก์ชันเหล่านี้:

### 1. การเก็บข้อมูลลง Storage (Persistence)
เมื่อผู้ใช้งานกดยืนยัน Login หรือเลือกสาขา ข้อมูลรหัสสีจะถูกเก็บใน `localStorage`:
```javascript
// บันทึกสีเข้า Storage
localStorage.setItem('primaryColor', company.web_setting_color);

// เคลียร์สีออกเมื่อผู้ใช้กด Logout
localStorage.removeItem('primaryColor');
```

### 2. การสร้างและประมวลผลเฉดสี (Dynamic Shade Generator)
ระบบจะดึงรหัสสีที่เก็บไว้มาสร้างเฉดสี (Shades 50-900) อัตโนมัติ เพื่อรองรับปุ่ม, ขอบเส้น, และสีโฮเวอร์ ผ่านยูทิลิตี้ `applyTheme` ในไฟล์ [theme.ts](file:///C:/Projects/sunshine/frontend/src/utils/theme.ts):
```javascript
// ระบบจะฉีดตัวแปร CSS Variables เข้า Root DOM อัตโนมัติ:
document.documentElement.style.setProperty('--color-primary-50', '#fff1f2'); // พื้นหลังอ่อนๆ
document.documentElement.style.setProperty('--color-primary-500', '#e11d48'); // สีหลักของปุ่ม
document.documentElement.style.setProperty('--color-primary-600', '#be123c'); // สีตอน Hover
// ... (ฉีดครบ 10 เฉดสี 50-900)
```

### 3. การแสดงผลด้วย Tailwind CSS
ฝั่งนักพัฒนา UI สามารถใช้คลาสสากล `primary` ได้ทันที สีจะปรับเปลี่ยนตามบริษัทโดยไม่ต้องแก้ไขโค้ดใด ๆ อีก:
* `bg-primary-500` (ปุ่มหลัก/เมนูหลัก)
* `hover:bg-primary-600` (สีปุ่มเมื่อชี้เมาส์)
* `text-primary-600` (ข้อความเน้นย้ำ)
* `bg-primary-50` (สีแถบไฮไลต์ที่เลือก)
* `border-primary-200` (ขอบเส้นสไตล์ธีมแบรนด์)

---

## 📋 คำแนะนำด่วนสำหรับการโยนเข้าบอท (Prompt to AI Bot)

หากคุณกำลังทำงานร่วมกับ AI Coding Assistant (เช่น Claude, ChatGPT หรือ Gemini) ในการเขียนโค้ดฝั่ง Backend สามารถใช้คำสั่งนี้สั่งบอทได้เลย:

> *"ช่วยเพิ่มคอลัมน์ชื่อ `web_setting_color` (VARCHAR(7) ค่าตั้งต้น `#f97316`) ลงในฐานข้อมูลของ web setting/บริษัท พร้อมทั้งแก้ไข API Endpoint ในการดึงข้อมูลบริษัท ให้มีการคืนค่าคอลัมน์ `web_setting_color` นี้กลับมาในรูปแบบ JSON และสร้างฟิลด์สำหรับเลือกสี (Color Picker) ในหน้าตั้งค่าหลังบ้าน โดยรับค่ารหัสสี Hex Code (เช่น `#f97316`) แล้วเซฟบันทึกกลับเข้าฐานข้อมูล"*
