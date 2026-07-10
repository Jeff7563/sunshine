# Import (Excel/CSV) shared components

Generic UI pieces for building an "import from Excel/CSV" modal, extracted from
the stock-receive import flow so other features don't have to re-implement the
drag-and-drop upload UI or the two-column modal layout. These components carry
**no business logic** (no parsing, no validation, no domain types) — that stays
in the feature that uses them.

## Components

### `FileDropzone`

Drag-and-drop / click-to-browse upload UI with a loading state.

```tsx
import { FileDropzone } from '@/components';

<FileDropzone
  onFileSelected={(file) => processFile(file)}
  isLoading={isParsing}
  accept=".xlsx,.xls,.csv"       // optional, this is the default
  title="ลากไฟล์ Excel / CSV มาวางที่นี่"   // optional
  subtitle="หรือคลิกเพื่อเลือกไฟล์ (.xlsx, .xls, .csv)" // optional
  loadingText="กำลังอ่านข้อมูลจากไฟล์..." // optional
/>
```

`onFileSelected` fires once with the picked `File` (drag-drop or file input) —
call your own parser on it, e.g. `importFromExcel` from
`@/regionAPI/st/st_excel_utils/utils/excelUtils`.

### `ImportModalShell`

Two-column modal layout: left pane for the dropzone/preview table, right pane
for a context sidebar plus action buttons. Wraps `ModalFrame` internally.

```tsx
import { ImportModalShell, FileDropzone, Button } from '@/components';

<ImportModalShell
  title="นำเข้าข้อมูลจาก Excel / CSV"
  subtitle="อัปโหลดไฟล์เพื่อตรวจสอบและนำเข้ารถ"
  onClose={onClose}
  mainContent={<FileDropzone onFileSelected={handleFile} isLoading={isParsing} />}
  sidebarContent={<MyContextPanel {...billContext} />}
  footerContent={
    <>
      <Button variant="primary" onClick={handleConfirm}>ยืนยันนำเข้า {count} รายการ</Button>
      <Button variant="outline" onClick={onClose}>ยกเลิก</Button>
    </>
  }
/>
```

Once a file is parsed, swap `mainContent` for your preview table (e.g. a
`DataGrid`) — `ImportModalShell` doesn't care what's inside either slot.

## What's deliberately NOT here

- File parsing — bring your own (`importFromExcel` or otherwise).
- Row validation / duplicate checks — domain-specific, keep it in your feature
  (see `stock-receive/lib/importValidation.ts` for an example pattern).
- Preview table / column definitions — use `DataGrid` +
  `useStockTableColumns`/`StockColumnPicker` from
  `@/features/stock/components/dashboard`, or your own table.

## Existing reference implementations

These predate the shared components above and were **not** refactored to use
them (to avoid touching working code) — use them as worked examples:

- `src/features/stock/pd/stock-receive/components/form/ImportExcelModal.tsx`
  — full-featured version with bill-context merge, duplicate validation, and
  tax-invoice grouping.
- `src/features/stock/st/stock-repair/components/form/RepairImportExcelModal.tsx`
  — simpler version, no validation.
