# Architecture Review: Stock, Parameters, and Premiums

เอกสารนี้แสดงการเปรียบเทียบโครงสร้างโฟลเดอร์ (Directory Architecture) ของ 3 โมดูลหลัก ได้แก่ `stock`, `parameters` และ `premiums` เพื่อประเมินคุณภาพและวางแผนปรับปรุงให้เป็นไปตาม Best Practices (Feature-Sliced Design)

## 📊 1. ตารางเปรียบเทียบโครงสร้างและข้อเสนอแนะ

| Feature Module | โครงสร้างปัจจุบัน (Current Architecture) | การประเมิน (Assessment) | ปัญหาที่พบ (Issues) | แนวทางแก้ไข (Proposed Action) |
| :--- | :--- | :--- | :--- | :--- |
| **`stock`** | **Feature-Sliced Design:** <br/>แยก Sub-features ไว้ที่ระดับ Root ชัดเจน (เช่น `stock-receive`, `stock-repair`) และแยก `components`, `hooks` ออกมา | 🟢 **ดีเยี่ยม (Excellent)** | - | ไม่ต้องแก้ไข |
| **`parameters`**| **Feature-Sliced Design:** <br/>แยก Setup domains ไว้ที่ระดับ Root ชัดเจน (เช่น `setup-branch`, `setup-company`) | 🟢 **ดีเยี่ยม (Excellent)** | - | ไม่ต้องแก้ไข |
| **`premiums`** | **Deep Nesting Anti-pattern:** <br/>นำ Sub-features หลักทั้งหมดไปซ่อนไว้ในโฟลเดอร์ `components` (เช่น `components/gift-spare/...`) | 🔴 **ควรปรับปรุง (Needs Improvement)** | 1. นำ Business Logic ไปปนกับ UI Components <br/>2. โครงสร้างลึกเกินไป (Deep Nesting) ค้นหาไฟล์ยาก | ย้าย Sub-features ออกจาก `components` มาไว้ที่ระดับ Root |

---

## 🏗️ 2. ภาพรวมโครงสร้างปัจจุบัน (Current Structure)

### 2.1 โครงสร้างที่ดี (`stock` & `parameters`)
✅ **ข้อดี:** ดูแลรักษาง่าย (Maintainable), แยกสัดส่วนชัดเจน (Separation of Concerns)

```text
src/features/stock/
├── components/         # ✔️ รวม UI Components ที่ใช้ร่วมกัน
├── hooks/              # ✔️ รวม Custom Hooks
├── stock-receive/      # ✔️ Sub-feature 1 (อยู่ระดับ Root)
├── stock-repair/       # ✔️ Sub-feature 2 (อยู่ระดับ Root)
└── ...
```

### 2.2 โครงสร้างที่มีปัญหา (`premiums`)
❌ **ข้อเสีย:** โฟลเดอร์ `components` ควรใช้เก็บแค่ UI Components แต่กลับถูกใช้เก็บ Features ทำให้โครงสร้างซ้อนกันลึกและสับสน

```text
src/features/premiums/
├── components/         # ❌ มีการเก็บ Features ไว้ในนี้
│   ├── gift-spare/     # ❌ Sub-feature หลักถูกซ่อนอยู่ลึก
│   │   ├── adjustment/ # ❌ ลึกไปอีกขั้น
│   │   ├── receive/    
│   │   └── ...
│   ├── reports/        # ❌ ควรอยู่ระดับ Root
│   ├── sales/          # ❌ ควรอยู่ระดับ Root
│   └── transfer/       # ❌ ควรอยู่ระดับ Root
├── endpoint/
└── services/
```

---

## 🗺️ 3. ตารางแผนการปรับปรุง (Refactoring Action Plan)

แผนนี้ออกแบบมาเพื่อแก้ไขปัญหา Deep Nesting ของโมดูล `premiums` โดยแบ่งเป็นขั้นตอนย่อยๆ (Small steps) เพื่อความปลอดภัยและง่ายต่อการรีวิว

| Step | Task | Description |
| :---: | :--- | :--- |
| **1** | **Re-structure Root** | สร้างโฟลเดอร์ย่อยระดับ Root ใน `features/premiums` เช่น `gift-spare`, `reports`, `sales`, `setup`, `transfer` |
| **2** | **Move Features** | ย้ายไฟล์และโฟลเดอร์ที่เป็น Features ออกจาก `features/premiums/components/` ไปยัง Root ตามที่สร้างไว้ใน Step 1 |
| **3** | **Clean up Components** | เคลียร์โฟลเดอร์ `components` ให้เหลือเฉพาะ Reusable UI Components (เช่น Button, Modal) จริงๆ เท่านั้น |
| **4** | **Update Import Paths** | ค้นหาและอัปเดต Path ของคำสั่ง `import` ทั่วทั้งโปรเจกต์ที่ชี้ไปยังไฟล์ที่ถูกย้าย เพื่อไม่ให้ Build พัง |
| **5** | **Test & Build** | รัน TypeScript Type Checking (`tsc`) และทดสอบการทำงานเพื่อยืนยันว่าโปรเจกต์ยังสามารถใช้งานได้ปกติ |

> [!NOTE] 
> การปรับปรุงโครงสร้างนี้จะไม่ลบ Business Logic หรือโค้ดเดิมทิ้ง (ปฏิบัติตามกติกาข้อ 7) เป็นเพียงการจัดระเบียบโฟลเดอร์ให้เป็นไปตาม Best Practices เท่านั้น
