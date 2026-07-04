# Stock Phase 1-4 Summary
> สรุปงานฝั่ง Frontend ของ Stock ตั้งแต่ Phase 1 ถึง Phase 4  
> อัปเดตล่าสุด: 2026-07-04  
> Commit อ้างอิงล่าสุด: `db0ed634`

---

## ภาพรวม

เอกสารนี้สรุปสิ่งที่ทำจริงในงาน Stock ชุด `Phase 1-4` โดยโฟกัสเฉพาะฝั่ง Frontend ตามขอบเขตที่ตกลงกันระหว่างทำงาน

สิ่งที่ **ทำแล้ว**:
- ปรับ UX / filter / label / permission / flow ของหน้ากลุ่ม stock ตามแผนเดิม
- ปิดงานฝั่ง transfer ตั้งแต่ `4D-4F` ครบ
- เพิ่ม comment ภาษาไทยในจุดที่แตะ contract กับ backend เพื่อให้ทีมอ่านต่อได้ง่าย

สิ่งที่ **ไม่ได้ทำในชุดนี้**:
- `Phase 5` ไม่ได้ทำ เพราะเป็นงานที่แตะ backend / API โดยตรง

---

## สถานะรวม

| Phase | หัวข้อ | สถานะ |
|---|---|---|
| Phase 1 | ประวัติรับรถ / dashboard receive | ทำแล้ว |
| Phase 2 | ต้นทุน / ค่าซ่อม / ประวัติซ่อม | ทำแล้ว |
| Phase 3 | เรียกเก็บ HQ / ประวัติเรียกเก็บ | ทำแล้ว |
| Phase 4 | โอนย้าย / รับโอน / อนุมัติ / inquiry / history | ทำแล้ว |
| Phase 5 | Backend / API | ไม่ทำในรอบนี้ |

---

## Phase 1 — ประวัติรับรถ

### เป้าหมาย
ยกระดับหน้า receive history ให้เป็น dashboard รายงานที่ใช้งานง่ายขึ้น และรองรับ filter แบบ stock pattern ใหม่

### สิ่งที่ทำ
- ปรับแนวทาง UI ให้ใช้ pattern dashboard + table ของ stock
- รองรับ filter แบบ checkbox / multi-select ตามแนว shared stock filter
- ปรับ metric / filter / การจัดการคอลัมน์ ให้สอดคล้องกับหน้ากลุ่ม stock อื่น

### กลุ่มไฟล์ที่เกี่ยว
- `frontend/src/features/stock/pd/stock-receive/components/containers/ReceiveHistoryContainer.tsx`
- `frontend/src/features/stock/pd/stock-receive/components/dashboard/ReceiveHistoryView.tsx`
- `frontend/src/features/stock/pd/stock-receive/lib/receiveFilters.ts`
- shared dashboard/filter components ใน `frontend/src/features/stock/components/dashboard/`

---

## Phase 2 — ต้นทุน / ค่าซ่อม

### เป้าหมาย
ปรับฝั่ง cost / repair ให้ใช้งานง่ายขึ้น, ลดความซ้ำซ้อนของหน้า history บางตัว, และจัดวางข้อมูลให้ตรงภาษาธุรกิจมากขึ้น

### สิ่งที่ทำ
- ปรับหน้า cost/repair ให้ align กับ stock UI pattern
- ปรับ label หลายจุดให้ชัดขึ้นตามภาษาที่ผู้ใช้จริงใช้
- ปรับประวัติซ่อมให้รองรับข้อมูลเชิงสรุปและ filter ที่ใช้งานได้มากขึ้น
- ถอดแนวคิดหน้า cost history แยกออกจากเส้นทางใช้งานหลักตามแผน

### กลุ่มไฟล์ที่เกี่ยว
- `frontend/src/features/stock/pd/stock-cost/...`
- `frontend/src/features/stock/st/stock-repair/...`
- shared table / filter / form shell components

---

## Phase 3 — เรียกเก็บ HQ

### เป้าหมาย
ปรับ flow เรียกเก็บรถ HQ และประวัติเรียกเก็บให้รองรับสถานะ, สิทธิ์สาขา, และการดูรายละเอียดได้ชัดขึ้น

### สิ่งที่ทำ
- ปรับตาราง/สถานะ/ประวัติให้ไปในทิศทาง dashboard มากขึ้น
- ผูก branch scope กับหน้าที่เกี่ยว
- ปรับรายละเอียดการแสดงผลของรายการเรียกเก็บให้เหมาะกับข้อมูล stock มากขึ้น

### กลุ่มไฟล์ที่เกี่ยว
- `frontend/src/features/stock/tf/stock-recall/...`
- shared stock filter / table / permission helpers

---

## Phase 4 — โอนย้าย

Phase 4 เป็นก้อนใหญ่ที่สุด และเป็นส่วนที่มีการเปลี่ยนแปลงหลักในรอบนี้

### 4A — โอนย้ายรถออกจากสาขา

#### สิ่งที่ทำ
- ปรับ label ให้สื่อความหมายทางธุรกิจชัดขึ้น
- ปรับ form และ table ให้รองรับ pattern การใช้งานจริงมากขึ้น
- เตรียมข้อมูลให้เชื่อมกับ flow inquiry / approval / history ต่อได้

#### กลุ่มไฟล์ที่เกี่ยว
- `frontend/src/features/stock/tf/stock-transfer/components/containers/BranchTransferFormContainer.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/form/...`

### 4B — โอนย้ายระหว่างคลัง

#### สิ่งที่ทำ
- ปรับการจัดวางหน้าจอ / tab / table ให้เข้ากับ pattern stock
- เก็บ shared behavior ให้ใช้กับ table และ tools menu ได้ดีขึ้น

### 4C — รับจากโอนย้าย

#### สิ่งที่ทำ
- ปรับ flow รับโอนให้เหลือ field สำคัญตาม requirement
- เพิ่ม lookup modal สำหรับเลือกใบโอนย้าย
- เพิ่มสิทธิ์/เงื่อนไขการแก้ `receive_date`
- ผูกข้อมูลต้นทาง/ปลายทางให้หน้า receive, history และ popup ใช้ร่วมกันได้

#### ไฟล์หลัก
- `frontend/src/features/stock/tf/stock-transfer/components/containers/TransferReceivingFormContainer.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/form/ReceivingHeaderForm.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/form/TransferReceivingLookupModal.tsx`

### 4D — อนุมัติโอนย้าย

#### สิ่งที่ทำ
- เพิ่ม multi-select สำหรับอนุมัติ/ปฏิเสธหลายใบ
- เพิ่ม preview ก่อน confirm
- เพิ่ม modal ปฏิเสธพร้อมเหตุผล
- เพิ่ม batch preview modal
- ปรับ approval table, details, selection, reorder, filter popup และ z-index ของ modal/alert

#### ไฟล์หลัก
- `frontend/src/features/stock/tf/stock-transfer/components/containers/TransferApprovalContainer.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/dashboard/TransferApprovalView.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/form/TransferApprovalBatchPreviewModal.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/form/TransferApprovalRejectModal.tsx`

### 4E — สอบถามประวัติรายคัน

#### สิ่งที่ทำ
- สร้าง adapter lifecycle สำหรับรวมข้อมูลรถ 1 คันจากหลายโมดูล
- สร้าง type กลางสำหรับ lifecycle
- ปรับหน้า inquiry ให้แสดงภาพรวม / ประวัติโอน / timeline แบบใช้งานจริง
- เพิ่ม timeline ที่กด filter ได้
- เพิ่ม popup รายละเอียดของ event แต่ละชนิด โดย reuse popup ของโมดูลจริง
- เอา mock ออกเมื่อจบงาน

#### ไฟล์หลัก
- `frontend/src/features/stock/tf/stock-transfer/components/TransferInquiryView.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/inquiry/VehicleOverviewTab.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/inquiry/TransferHistoryTab.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/inquiry/LifecycleTimeline.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/inquiry/LifecycleDetailModal.tsx`
- `frontend/src/features/stock/tf/stock-transfer/lib/vehicleLifecycle.ts`
- `frontend/src/features/stock/tf/stock-transfer/lib/vehicleLifecycleTypes.ts`
- `frontend/src/regionAPI/st/st_stock_report/api.ts`

### 4F — ประวัติการโอนย้าย

#### สิ่งที่ทำ
- เพิ่ม filter แยก `สาขาต้นทาง / คลังต้นทาง / สาขาปลายทาง / คลังปลายทาง`
- ใช้ branch scope จริงใน container
- เพิ่ม checkbox selection แบบคง state ได้
- เพิ่ม popup รายละเอียดแบบ read-only
- เพิ่ม export Excel แบบเลือกเฉพาะแถว
- เพิ่ม export status card พร้อม progress / ready state / download / auto close animation
- ปรับ table ให้ใช้ pattern เดียวกับ `/stock/receive/history`
- ลบ mock fallback ออกเมื่อปิดงาน

#### ไฟล์หลัก
- `frontend/src/features/stock/tf/stock-transfer/components/containers/TransferHistoryContainer.tsx`
- `frontend/src/features/stock/tf/stock-transfer/components/dashboard/TransferHistoryView.tsx`
- `frontend/src/features/stock/tf/stock-transfer/lib/transferHistoryFilters.ts`
- `frontend/src/features/stock/utils/excelUtils.ts`

---

## Shared / Infrastructure ที่ถูกใช้จริงระหว่าง Phase 1-4

แม้เอกสารนี้โฟกัส Phase 1-4 แต่มี shared parts บางตัวที่ถูกแตะจริงเพื่อให้เฟสเหล่านี้ทำงานได้:

- `frontend/src/features/stock/components/dashboard/StockFilterPanel.tsx`
- `frontend/src/features/stock/components/dashboard/StockHistoryTable.tsx`
- `frontend/src/features/stock/components/dashboard/useStockTableColumns.ts`
- `frontend/src/components/modals/DetailModalShell.tsx`
- `frontend/src/utils/sweetalert.ts`

สิ่งที่ shared เหล่านี้ช่วย:
- soft filter popup
- column picker / reorder
- table style กลางของ stock
- modal shell ที่ reuse ได้หลายหน้า
- alert / confirm ที่ไม่ชน z-index กับ popup ใหม่

---

## งานที่ intentionally ไม่ทำ

### Phase 5 — Backend / API

ไม่ได้ทำในรอบนี้ เพราะตกลงกันว่าไม่แตะ backend

ตัวอย่างสิ่งที่อยู่ใน Phase 5:
- batch approve / reject endpoint
- lifecycle inquiry endpoint กลาง
- transfer history export endpoint
- branch scope middleware
- receive/repair/recall filters ฝั่ง API

สรุปคือรอบนี้จบที่ frontend ของ `Phase 1-4`

---

## สิ่งที่ตรวจแล้ว

- ลบ mock ของ `4F` ออกแล้ว
- ใส่ comment ภาษาไทยในจุดที่แตะ contract กับ backend แล้ว
- commit งานเรียบร้อยแล้วที่ `db0ed634`
- working tree สะอาดหลัง commit

หมายเหตุ:
- `npm run check` ของทั้ง repo ยังมี TypeScript errors เดิมบางส่วนอยู่นอก scope งานนี้
- ระหว่างปิดงาน มีการแก้ error ที่เกี่ยวกับไฟล์ใน Phase 4 ที่พบระหว่างตรวจซ้ำแล้ว

---

## ไฟล์สำคัญมากของงานรอบนี้

| ไฟล์ | บทบาท |
|---|---|
| `frontend/src/features/stock/tf/stock-transfer/components/containers/TransferApprovalContainer.tsx` | logic หลักของ 4D |
| `frontend/src/features/stock/tf/stock-transfer/components/dashboard/TransferApprovalView.tsx` | UI หลักของ 4D |
| `frontend/src/features/stock/tf/stock-transfer/components/containers/TransferReceivingFormContainer.tsx` | logic หลักของ 4C |
| `frontend/src/features/stock/tf/stock-transfer/components/TransferInquiryView.tsx` | entry หลักของ 4E |
| `frontend/src/features/stock/tf/stock-transfer/lib/vehicleLifecycle.ts` | adapter หลักของ 4E |
| `frontend/src/features/stock/tf/stock-transfer/components/containers/TransferHistoryContainer.tsx` | logic หลักของ 4F |
| `frontend/src/features/stock/tf/stock-transfer/components/dashboard/TransferHistoryView.tsx` | UI หลักของ 4F |

---

## สรุปปิดงาน

ถ้านับตามขอบเขตที่ตกลงกัน:
- `Phase 1-4` ฝั่ง frontend = ทำเสร็จแล้ว
- `Phase 5` = ไม่ทำ เพราะเป็นงาน backend

ดังนั้น milestone ของ stock ชุดนี้ในฝั่ง frontend ถือว่าปิดงานได้แล้ว
