# Sales Dashboard

Sales Dashboard เป็นหน้ารวมเคสการขายที่รองรับการค้นหาและกรองเคสตามเงื่อนไขต่าง ๆ เช่น
- สาขา
- ประเภทใบ
- สภาพรถ
- แหล่งที่มา
- สถานะ
- สถานะเปิดขาย

## Route
- `/sales/dashboard`

## Component structure
- `pages/SalesDashboardPage.tsx` - หน้า dashboard หลัก
- `components/FilterPanel.tsx` - ตัวกรองด้านข้าง
- `components/CaseRowActions.tsx` - ปุ่มแก้ไข / ยกเลิก / เปิดขาย
- `components/OpenForSaleBadge.tsx` - แสดงสถานะเปิดขาย
- `components/SourceBadge.tsx` - แสดงแหล่งที่มา
- `hooks/useSalesDashboard.ts` - hook สำหรับโหลดข้อมูลและจัดการ action
- `service.ts` - service layer สำหรับเรียก API และ mock fallback
- `store.ts` - Zustand store สำหรับเก็บ filter state

## Accessibility
- ใช้ `<label htmlFor="...">` กับ input และ select ทุกตัว
- ปุ่ม action มี `aria-label` สำหรับบอกบริบทเคสชัดเจน
- สรุปข้อมูลและตารางมี `aria-live` / `aria-labelledby`

## Testing
- ใช้ Vitest + Testing Library
- รัน `npm run test` เพื่อรัน test suite
- ตัวอย่าง test file อยู่ใน `components/__tests__/`

## Mock mode
- การโหลดข้อมูลจะใช้ mock default เมื่อกำลังพัฒนา
- หากต้องการปิด mock service ให้ตั้ง `VITE_SALES_DASHBOARD_USE_MOCK=false` ใน `.env`
