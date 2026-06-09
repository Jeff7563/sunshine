# View Components

แต่ละ view component คือ wrapper ที่ดัดแปลง props จาก SalesPromotionPage และส่งต่อไปยัง actual components

## PromotionListView

**File**: `PromotionListView.tsx`

```tsx
interface PromotionListViewProps {
  promotions: PromotionConfig[];
  search: string;
  onSearchChange: (value: string) => void;
  onNew: () => void;
  onHistory: () => void;
  onSelect: (promo: PromotionConfig) => void;
  getStatus: (start: string, end: string) => { label: string; color: string };
}
```

**ความรับผิดชอบ**:
- แสดง UI แบบ List/Grid ของแคมเปญ
- ให้ค้นหา/ลอกแบบ
- ส่งเหตุการณ์กลับไปยัง main page

**ใช้ components**: `PromotionHistory`

## PromotionEntryView

**File**: `PromotionEntryView.tsx`

```tsx
interface PromotionEntryViewProps {
  form: any;
  onFormChange: (value: any) => void;
  entryTab: 'info' | 'products' | 'setup';
  onTabChange: (tab: 'info' | 'products' | 'setup') => void;
  selectedPromo: PromotionConfig | null;
  onBack: () => void;
  onInquiry: () => void;
  onSubmit: () => void;
}
```

**ความรับผิดชอบ**:
- แสดง PromotionForm พร้อม header
- จัดการ tab switching (info, products, setup)
- ส่งเหตุการณ์ back/inquiry/submit

**ใช้ components**: `PromotionForm`

## PromotionHistoryView

**File**: `PromotionHistoryView.tsx`

```tsx
interface PromotionHistoryViewProps {
  saleRecords: any[];
  promotions: PromotionConfig[];
  onBack: () => void;
}
```

**ความรับผิดชอบ**:
- แสดงประวัติการใช้งานแคมเปญ
- แสดงสัญญา/บิลที่เกี่ยวข้อง
- ให้ back ไปยัง list view

**ใช้ components**: `PromotionUsageHistory`

## Memo Optimization

ทั้ง 3 view components ใช้ `React.memo` เพื่อหลีกเลี่ยง re-render ที่ไม่จำเป็นเมื่อ props ไม่เปลี่ยน

```tsx
const PromotionListView = memo<PromotionListViewProps>(({...}) => {
  // ...
});

PromotionListView.displayName = 'PromotionListView';
```

## การดัดแปลง Props

View components ดัดแปลง naming เพื่อให้ชัดเจน:
- `setSearch` → `onSearchChange`
- `setTab` → `onTabChange`
- `setForm` → `onFormChange`

เพื่อให้ชัดเจนว่าเป็น event handlers ที่ส่งข้อมูลกลับไปยัง parent
