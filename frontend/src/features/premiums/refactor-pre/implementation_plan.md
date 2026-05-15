# Implementation Plan: Premiums Module Refactoring

เป้าหมายของแผนนี้คือการแก้ปัญหา Deep Nesting ของโมดูล `premiums` ด้วยการย้าย Sub-features ที่ถูกซ่อนอยู่ในโฟลเดอร์ `components` ออกมาไว้ที่ระดับ Root (ทำตามหลัก Feature-Sliced Design เหมือนโมดูล `stock` และ `parameters`)

## User Review Required

> [!WARNING]
> การย้ายโฟลเดอร์ในโปรเจกต์ขนาดใหญ่อาจส่งผลกระทบต่อ `import` paths ในไฟล์ต่าง ๆ เป็นจำนวนมาก 
> โปรดตรวจสอบชุดคำสั่งด้านล่างว่าครอบคลุม Sub-features ที่คุณต้องการให้ย้ายหรือไม่ หากคอนเฟิร์มแล้ว ทางผมสามารถรันคำสั่งเหล่านี้และใช้ Tool เพื่อไล่แก้ Path ให้ได้ครับ

## Proposed Changes (ชุดคำสั่งที่ต้องใช้)

ระบบปฏิบัติการที่ใช้คือ Windows (PowerShell) เราจะทำการย้ายโฟลเดอร์เหล่านี้จาก `features/premiums/components/` มาไว้ที่ `features/premiums/`

### 1. คำสั่งสร้างโฟลเดอร์และย้าย Sub-features

```powershell
# 1. เปลี่ยน directory เข้าไปที่โฟลเดอร์ premiums
cd c:\Projects\sunshine\frontend\src\features\premiums

# 2. ย้ายโฟลเดอร์ Features หลักออกมาที่ระดับ Root ของ premiums
Move-Item -Path "components\gift-spare" -Destination ".\"
Move-Item -Path "components\reports" -Destination ".\"
Move-Item -Path "components\sales" -Destination ".\"
Move-Item -Path "components\setup" -Destination ".\"
Move-Item -Path "components\transfer" -Destination ".\"
Move-Item -Path "components\sections" -Destination ".\"
```

> [!NOTE] 
> ไฟล์ `.tsx` อื่น ๆ ที่ยังค้างอยู่ในโฟลเดอร์ `components` เช่น `PremiumsLayout.tsx` หรือ `BranchTransfer.tsx` เบื้องต้นจะถูกเก็บไว้ที่เดิมก่อนเพื่อความปลอดภัย หากต้องการให้ย้ายไฟล์เหล่านี้ด้วย (เช่น ย้าย `PremiumsLayout.tsx` ไปสร้างโฟลเดอร์ `layout`) โปรดแจ้งเพิ่มเติม

### 2. ผลลัพธ์ของโครงสร้างใหม่ (Expected Directory Structure)

#### [NEW] (ตำแหน่งใหม่หลังจากย้าย)
- `src/features/premiums/gift-spare/`
- `src/features/premiums/reports/`
- `src/features/premiums/sales/`
- `src/features/premiums/setup/`
- `src/features/premiums/transfer/`
- `src/features/premiums/sections/`

#### [MODIFY] (ตำแหน่งเดิมที่จะถูกเคลียร์ออก)
- `src/features/premiums/components/` (จะเหลือแค่ไฟล์ UI อย่างเดียว)

## Verification Plan

หลังจากรันคำสั่งย้ายโฟลเดอร์เสร็จสิ้น สิ่งที่ต้องทำต่อไปคือ:
1. **Global Search & Replace:** ค้นหา `import ... from '@/features/premiums/components/gift-spare/...'` และแทนที่ด้วย `import ... from '@/features/premiums/gift-spare/...'` ในทุกไฟล์
2. **Automated Tests / Type Checking:** รันคำสั่ง `npx tsc --noEmit` หรือ `npm run build` เพื่อตรวจสอบว่าไม่มี Error ของ Import path ที่ผิดพลาด
3. **Manual Verification:** เปิดเบราว์เซอร์ไปที่หน้า Premiums และหน้าลูก ๆ เพื่อเช็คว่าโหลดขึ้นมาได้ปกติ
