# **🛠️ Stock Module — Error Cleanup Workplan**

> **เป้าหมาย:** ไล่แก้ TypeScript errors ทุกไฟล์ใน `src/features/stock` ให้ build ผ่านสะอาด (Zero Errors)
> **สถานะปัจจุบัน:** ✅ ดำเนินการแล้วเสร็จในส่วน Transfer, Receive, Cost และ Recall

---

## **📊 ภาพรวมความคืบหน้า (Progress Overview)**

| **Sub-module** | **สถานะ** | **ประเมินความซับซ้อน** | **หมายเหตุ** |
| --- | --- | --- | --- |
| `stock-receive` | ✅ Done | 🔴 สูง | แก้ไข Props mismatch และ isReadOnly แล้ว |
| `stock-transfer` | ✅ Done | 🔴 สูง | Standardize naming (transfer_no) และ Logic UI แล้ว |
| `stock-cost` | ✅ Done | 🟡 กลาง | แก้ไข types due_date และ cost_type แล้ว |
| `stock-repair` | ✅ Done | 🟡 กลาง | แก้ไข Type inference และ parameter mismatch แล้ว |
| `stock-recall` | ✅ Done | 🟡 กลาง | แก้ไข Alert missing และ RecallHistoryItem types แล้ว |
| `stock-report` | ⬜ Waiting | 🟢 ต่ำ | เน้นลบ Unused variables/imports |
| `components` (shared) | ✅ Done | 🔴 สูง | ปรับ StickyFormHeader และ Table components แล้ว |

---

## **📝 Progress Tracker (Detailed)**

### **✅ Phase 0 — Foundation (Completed)**
- [x] P0-1: `src/features/stock/types.ts`
- [x] P0-2: `src/features/stock/stock-receive/types.ts`
- [x] P0-3: `src/features/stock/stock-transfer/types.ts`
- [x] P0-4: `src/features/stock/stock-cost/types.ts`
- [x] P0-6: `src/features/stock/stock-recall/types.ts`

### **✅ Phase 1 — Shared Components (Completed)**
- [x] P1-1: `components/DashboardMainTable.tsx`
- [x] P1-6: `components/StickyFormHeader.tsx` (Added optional onSave for Read-only)
- [x] P1-3: `components/VoidInformationBanner.tsx`

### **✅ Phase 2 — Stock Receive (Completed)**
- [x] P2-8: `components/VehicleListTable.tsx` (Added isReadOnly)
- [x] P2-9: `components/VehicleTabContent.tsx`
- [x] P2-13: `pages/StockReceivePage.tsx` (Cleaned up unused code)

### **✅ Phase 3 — Stock Transfer (Completed)**
- [x] P3-6: `components/TransferHeaderForm.tsx` (Standardized isReadOnly)
- [x] P3-9: `components/TransferVehicleSelection.tsx` (Standardized isReadOnly)
- [x] P3-13: `pages/TransferReceivingPage.tsx` (Fixed Property mapping)
- [x] P3-5: `components/TransferDashboard.tsx` (Simplified interface)

### **✅ Phase 4 — Stock Cost (Completed)**
- [x] P4-1: `hooks/useStockCost.ts` (Fixed payment_type mismatch)
- [x] P4-2: `hooks/useStockCostForm.ts` (Fixed due_date type)
- [x] P4-5: `components/CostDashboard.tsx` (Fixed onRequestCancel args)
- [x] P4-9: `pages/StockCostPage.tsx` (Resolved duplicate imports)

### **✅ Phase 5 — Stock Repair (Completed)**
- [x] P5-7: `pages/StockRepairPage.tsx`
- [x] P5-8: `pages/RepairHistoryPage.tsx`

### **✅ Phase 6 — Stock Recall (Completed)**
- [x] P6-1: `hooks/useStockRecall.ts` (Fixed Alert context)
- [x] P6-4: `pages/RecallHQPage.tsx` (Standardized imports)

### **⬜ Phase 7 — Stock Report (Pending)**
- [ ] P7-1: `pages/StockReportHubPage.tsx`
- [ ] P7-2: `pages/ReportInventoryPage.tsx`
- [ ] P7-3: `pages/ReportReceiveSummaryPage.tsx`

---

## **🔍 แผนการดำเนินการขั้นต่อไป**
1. **Phase 5 (Repair)**: แก้ไขหน้า `RepairHistoryPage` ที่มีปัญหา Type inference ใน Table
2. **Phase 7 (Report)**: ไล่ทำความสะอาดไฟล์ Report ทั้ง 12 ไฟล์เพื่อลด Bundle size และแก้ Lint warnings
3. **Phase 8 (Final)**: ตรวจสอบ Audit Log และ Enum mismatch ทั้งหมด

---
*อัปเดตล่าสุด: 11 พฤษภาคม 2026*
