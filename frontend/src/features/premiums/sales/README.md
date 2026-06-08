# Sales Promotion Module

โมดูลจัดการแคมเปญโปรโมชันการขาย

## โครงสร้าง

```
sales/
├── SalesPromotionPage.tsx          # หน้าหลัก - Orchestrator ที่จัดการ state และ view routing
├── ProductSalesPage.tsx            # หน้าจัดการการขาย
├── types.ts                         # Type definitions สำหรับโปรโมชัน
├── mockData.ts                      # Mock data สำหรับ UI development
├── components/                      # ส่วนประกอบเล็กๆ
│   ├── PromotionHistory.tsx        # แสดงรายชื่อแคมเปญ
│   ├── PromotionUsageHistory.tsx    # แสดงประวัติการใช้งาน
│   ├── PromotionForm.tsx            # ฟอร์มบันทึก/แก้ไขแคมเปญ
│   ├── PromotionInquiryModal.tsx    # Modal ค้นหา
│   └── PromotionSelectionModals.tsx # Modals ทั่วไป
└── views/                           # View components - แต่ละหน้าแสดงผล
    ├── PromotionListView.tsx        # มุมมองรายชื่อ (list)
    ├── PromotionEntryView.tsx       # มุมมองบันทึกข้อมูล (entry/form)
    ├── PromotionHistoryView.tsx     # มุมมองประวัติ (history)
    └── index.ts                     # Export สำหรับ import ง่าย
```

## Flow

```
SalesPromotionPage (State Management & Navigation)
    ├─→ PromotionListView (view === 'list')
    │   └─→ PromotionHistory
    │
    ├─→ PromotionEntryView (view === 'entry')
    │   └─→ PromotionForm
    │       ├─→ PromotionBranchModal
    │       └─→ CustomerGroupModal
    │
    ├─→ PromotionHistoryView (view === 'history')
    │   └─→ PromotionUsageHistory
    │
    └─→ PromotionInquiryModal (Global modal)
```

## ส่วนประกอบหลัก

### SalesPromotionPage.tsx
- **หน้าที่**: State management + View orchestration
- **State**:
  - `view`: ควบคุมการแสดง List / Entry / History
  - `promotions`: รายชื่อแคมเปญ
  - `form`: ข้อมูลฟอร์มสำหรับ entry
  - `selectedPromo`: แคมเปญที่เลือก
  - `entryTab`: แท็บในหน้า Entry
- **ความรับผิดชอบ**:
  - รับ/ส่ง props ไปยัง views
  - จัดการตรรมชาติเหตุการณ์ (submit, navigate, etc)
  - เก็บข้อมูลแบบ UI-only (ยังไม่มี backend)

### View Components
แต่ละ view เป็น wrapper ที่รับ props จาก main page และส่งต่อไปยัง components

- **PromotionListView**: List view
- **PromotionEntryView**: Form entry view  
- **PromotionHistoryView**: History view

### PromotionForm.tsx
ฟอร์มหลักสำหรับบันทึก/แก้ไขแคมเปญ มี 3 tabs:
1. **info**: ข้อมูลพื้นฐาน (ชื่อ, วันที่, สาขา, กลุ่มลูกค้า, ฯลฯ)
2. **products**: เลือกสินค้า
3. **setup**: ตั้งค่าราคารถตามยี่ห้า/รุ่น

## UI Patterns (จาก Design Standard V4)

### Typography
- `PageTitle`: หัวข้อหลักหน้าจอ (24px)
- `SectionTitle`: หัวข้อแบ่งส่วน (20px)
- `BodyText`: เนื้อหาธรรมดา (16px)

### Components
- `LineTabs`: เมนูแท็บแบบเส้นขีดล่าง
- `StickyFormHeader`: แถบตรึงด้านบนสำหรับหัวข้อฟอร์ม
- `LookupField`: ฟิลด์ค้นหากับ modal

### Colors (McLaren 70/20/5/5)
- **70%**: White (`#FFFFFF`)
- **20%**: Kinetic Orange (`#F97316`)
- **5%**: Deep Black (`#0A0A0A`)
- **5%**: Neutral Grey (`#9CA3AF`)

## การใช้งาน

```tsx
import SalesPromotionPage from '@/features/premiums/sales/SalesPromotionPage';

export default function App() {
  return <SalesPromotionPage />;
}
```

## ขั้นตอนต่อไป (TODO)

- [ ] เชื่อมต่อ Backend API
- [ ] เพิ่ม validation rules
- [ ] จัดเก็บ promotion history เป็นประจำ
- [ ] เพิ่ม analytics dashboard
