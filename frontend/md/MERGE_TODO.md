# สรุปสถานะ Merge และงานที่ต้องทำต่อ

> อัปเดต: 4 กรกฎาคม 2568  
> เป็นบันทึกต่อจาก session ก่อนที่แก้ merge conflicts ระหว่าง branch ของผมกับ branch `frontend` (โครงสร้างใหม่ของพี่)

---

## ✅ สิ่งที่ทำเสร็จแล้ว

### Merge Conflict Resolution
- แก้ conflict ทั้งหมด 63+ ไฟล์ เสร็จแล้ว
- ยึดโครงสร้างตาม branch `frontend` (regionAPI, new paths)
- รักษางานใหม่ของผม (stock, sales, recall, transfer, repair ต่างๆ)

### TypeScript Errors ที่แก้แล้ว
1. **Barrel export conflicts (TS2308)** — แก้แล้ว
   - `AuditFieldChange` / `AuditActionLog`: ย้ายออกจาก `st` barrel, เก็บ local definition ใน `st_stock_shared/types.ts`
   - `BranchItem` / `BranchFormData`: re-export จาก `og_branch/types` แทน any placeholder
   - `ColorItem`: เปลี่ยนชื่อเป็น `StockColorItem` ใน `st_stock_extras/types.ts`

2. **Missing module paths (TS2307)** — แก้แล้ว (26+ ไฟล์)
   - `@/features/stock/utils/loginUser` → `@/regionAPI/st/st_excel_utils/utils/loginUser`
   - `@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator` → `@/regionAPI/doc/doc_number_setup/useDocumentGenerator`
   - `@/features/parameters/setup-rejection-reasons/hooks/useRejectionReason` → `@/regionAPI/sl/sl_rejection_reason/hook`
   - `@/features/parameters/setup-organization/branch/hooks/useSetupBranch` → `@/regionAPI/og/og_branch/useSetupBranch`
   - `@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse` → `@/regionAPI/st/st_warehouses/useSetupWarehouse`
   - `@/features/auth/hooks/useAuth` → `@/regionAPI/auth/useAuth`
   - `../../../tf/stock-transfer/types` → `@/regionAPI/st/st_stock_transfer/types`
   - `@/utils/format` → `@/utils/core/format`
   - `../types` (stock-repair pages) → `@/regionAPI/st/st_stock_repair/types`
   - `../types` (stock-transfer pages) → `@/regionAPI/st/st_stock_transfer/types`
   - `../../../pd/stock-receive/types` → `@/regionAPI/st/st_stock_receive/types`
   - `../../../utils/auditLogger` → `@/utils/audit/auditLogger`
   - `@/utils/salesConfirmAlert.tsx` → `@/utils/alerts/salesConfirmAlert`
   - `../hooks/useSalesOrder` → `@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder`
   - `../hooks/useSalesOrderForm` → `@/regionAPI/sl/sl_sales_order/hooks/useSalesOrderForm`
   - `../hooks/useValuationRecordForm` → `@/regionAPI/sl/sl_sales_valuation/hooks/useValuationRecordForm`
   - `../utils/valuationStorage` → `@/regionAPI/sl/sl_sales_valuation/utils/valuationStorage`
   - `@/features/parameters/setup-product` (useSetupProduct) → `@/regionAPI/hooks`

3. **Property name mismatches** — แก้แล้ว
   - `BranchItem.branch_id` → `BranchItem.id` ใน RecallFormContainer, RecallFormHeader, TransferHistoryContainer, RepairImportHeaderForm, RepairInfoForm

4. **Other fixes**
   - `ogCascadeHelper.ts`: `branch_status?: number` → `boolean`
   - `Account` type: เพิ่ม `department_group?: string | null`
   - `st_stock_extras/types.ts`: rename `ColorItem` → `StockColorItem`
   - `st_stock_vehicle/index.ts`: เปลี่ยนเป็น named exports แทน `export *` เพื่อป้องกัน barrel conflict
   - `transferVehicleMappers.ts`: `warehouse_id` → `to_warehouse_id`

---

## ❌ TypeScript Errors ที่ยังเหลืออยู่ (ต้องแก้ต่อ)

เปิดไฟล์แล้วแก้ทีละไฟล์ตามด้านล่าง:

### 1. `src/features/stock/tf/stock-transfer/components/form/TransferBranchVehicleTable.tsx` — line 617
**Error**: `Type '{ value: string; label: string | undefined; }[]' is not assignable to type 'FilterSelectOption[]'`

**วิธีแก้**: ใน `warehouseOptions` ประมาณ line 140:
```typescript
// เดิม
return { value: id, label: wh?.warehouse_name || id };
// แก้เป็น
return { value: id, label: wh?.warehouse_name ?? id };
```
หรือ cast ให้ชัดเจน:
```typescript
return { value: id, label: (wh?.warehouse_name || id) as string };
```

---

### 2. `src/features/stock/pd/stock-cost/components/containers/CostFormContainer.tsx`

**Error A** — line 121: Thai string `"รถคืน"` (encoding issue แสดงเป็น `"��������"`)  
ไฟล์อาจมีปัญหา encoding หรือ string literal ไม่ตรงกับ `StockStatus` union

**วิธีแก้**: เปิดไฟล์แล้วหาบรรทัด ~121 ที่เปรียบเทียบ `StockStatus` กับ string ใดๆ แล้วแก้ให้ตรง union type:
```typescript
type StockStatus = 'พร้อมขาย' | 'จองแล้ว' | 'ขายแล้ว' | 'รับเทิร์น' | 'ประมูล' | 'รับซื้อ' | 'รถคืน' | 'In Stock' | 'Ready for Sale';
```

**Error B** — line 482: `BranchItem[]` cast to `Record<string, unknown>[]`  
**วิธีแก้**:
```typescript
// เดิม
branches as Record<string, unknown>[]
// แก้เป็น
branches as unknown as Record<string, unknown>[]
```

---

### 3. `src/features/stock/pd/stock-extras/components/containers/VehicleEditDetailContainer.tsx`

**Error A** — line 99: `VehicleEditDetailFormData` not assignable to `Record<string, unknown>`  
**วิธีแก้**:
```typescript
// แก้ cast เป็น double cast
trackChanges(original as unknown as Record<string, unknown>, ...)
```

**Error B** — line 494: `brand_name` does not exist  
เปิดดูว่า model type ตรงไหนที่ไม่มี `brand_name` → เพิ่ม `brand_name?` ใน interface หรือใช้ `(model as any).brand_name`

---

### 4. `src/features/stock/pd/stock-receive/components/containers/ReceiveFormContainer.tsx` — line 405
**Error**: `StockReceiveItem` not assignable to `Record<string, unknown>`

**วิธีแก้**:
```typescript
trackChanges(item as unknown as Record<string, unknown>, ...)
```

---

### 5. `src/features/stock/st/stock-repair/components/modals/RepairViewModal.tsx` — line 127
**Error**: `Dispatch<SetStateAction<...>>` not assignable to `(data: StockRepairFormData) => void`

**วิธีแก้**: เปิดไฟล์ดู prop ที่ pass มา — ต้อง wrap หรือ cast:
```typescript
// ถ้า prop รับ (data: StockRepairFormData) => void
// แต่ pass setState ไป → ต้องสร้าง wrapper
onEdit={(data) => setEditItem(data as unknown as Omit<StockRepairItem, 'repair_items'>)}
```

---

### 6. `src/features/stock/tf/stock-recall/components/containers/RecallFormContainer.tsx` — line 203
**Error**: Thai string `"รถคืน"` ไม่อยู่ใน `StockStatus` union (encoding issue)

**วิธีแก้**: ดูบรรทัด 203 หาตรงที่ set `stock_status` แล้วแก้ให้เป็น string ที่อยู่ใน union:
```typescript
// ตรวจว่า 'รถคืน' อยู่ใน StockStatus หรือเปล่า
// ถ้ายังไม่มี ให้เพิ่มใน st_stock_shared/types.ts:
export type StockStatus = ... | 'รถคืน' | ...;
// หรือ cast:
transfer_status: 'รถคืน' as StockStatus,
```

---

### 7. `src/features/stock/tf/stock-transfer/components/containers/BranchTransferFormContainer.tsx` — line 172
**Error**: `chassisExists` declared but never read (TS6133)

**วิธีแก้**: ลบตัวแปรออก หรือเพิ่ม underscore:
```typescript
const _chassisExists = ... // prefix _ เพื่อบอก TypeScript ว่าตั้งใจไม่ใช้
```

---

### 8. `src/features/stock/components/dashboard/StockHistoryTable.tsx` — lines 65-81
**Error**: Generic type `T` constraint issues

**วิธีแก้**: เปิดดู component definition แล้วเพิ่ม constraint:
```typescript
// เดิม
interface Props<T> {
// แก้เป็น
interface Props<T extends { id?: string | number }> {
```

---

### 9. `src/features/sales/sales-installment/pages/SalesInstallmentCreditApprovalPage.tsx` — lines 103, 110
**Error**: `assignedDate: string | undefined` ไม่ตรงกับ `SiteVisitTask.assignedDate: string`

**วิธีแก้**: เปิดดู `SiteVisitTask` type ใน `sl_checker_site_visit/types.ts` แล้วทำให้ optional:
```typescript
assignedDate?: string;  // เพิ่ม ? ให้เป็น optional
```
หรือเพิ่ม fallback ตรงที่สร้าง object:
```typescript
assignedDate: someValue ?? '',
```

---

### 10. `src/regionAPI/audit/audit_action_log/hook.ts` — line 3
**Error**: `AuditActionLog` imported but never used

**วิธีแก้**: ลบ import `AuditActionLog` ออก หรือเปลี่ยนเป็น `type` import ที่ใช้จริง

---

## 📝 หมายเหตุสำคัญ

- ไฟล์ที่มีปัญหา **encoding Thai** (แสดงเป็น `"��������"`) ให้เปิดด้วย VSCode แล้วดูว่า encoding เป็น UTF-8 หรือเปล่า ถ้า string ผิดให้พิมพ์ใหม่
- Error ส่วนใหญ่ที่เหลือ **ไม่ใช่ merge conflict** — เป็น pre-existing type issues ที่มีอยู่แล้วในโค้ดของผม แค่โดน strict TypeScript check จับเพิ่ม
- รันตรวจด้วย: `cd frontend && npm run check`
- Build จริง: `cd frontend && npm run build`

---

## 🔧 คำสั่งที่ใช้บ่อย

```bash
# เช็ค TypeScript errors
cd frontend
npm run check

# Build production
npm run build

# Dev server
npm run dev

# เช็ค UTF-8 encoding
npm run check:utf8
```
