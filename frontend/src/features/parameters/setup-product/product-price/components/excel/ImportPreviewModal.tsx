/**
 * Modal: นำเข้าและตรวจสอบข้อมูล Excel ก่อนบันทึก
 *
 * หน้าที่:
 * - เลือกไฟล์ผ่าน FileDropzone (ImportModalShell)
 * - แสดงแถวที่ parse ได้แยกตาม sheet (เงินสด/เงินผ่อน)
 * - ลบแถว, แจ้ง error, ยืนยันส่งนำเข้า
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx
 * - Types: PdProductPriceImportPreviewSheet จาก pd_product_price
 */
import { TbAlertTriangle, TbTrash } from "react-icons/tb";
import { Button, FileDropzone, ImportModalShell } from "@/components";
import type { PdProductPriceImportPreviewSheet } from "@/regionAPI/pd/pd_product_price";

type ImportPreviewModalProps = {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  importSheets: PdProductPriceImportPreviewSheet[];
  hasErrors: boolean;
  isParsing?: boolean;
  onFileSelected: (file: File) => void | Promise<void>;
  onClear: () => void;
  onRemoveRow: (sheetName: string, id: number) => void;
  onSubmit: () => void;
};

const ImportPreviewModal = ({
  isOpen,
  onClose,
  fileName,
  importSheets,
  hasErrors,
  isParsing = false,
  onFileSelected,
  onClear,
  onRemoveRow,
  onSubmit,
}: ImportPreviewModalProps) => {
  if (!isOpen) return null;

  const hasPreview = importSheets.length > 0;
  const totalRows = importSheets.reduce((sum, sheet) => sum + sheet.rows.length, 0);
  const errorCount = importSheets.reduce(
    (sum, sheet) => sum + sheet.rows.filter((r) => r.errors.length).length,
    0,
  );

  const mainContent = hasPreview ? (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-6">
      {importSheets.map((sheet, sIdx) => {
        const sheetErrorCount = sheet.rows.filter((r) => r.errors.length).length;
        return (
          <div
            key={sheet.sheetName || sIdx}
            className="space-y-2 border border-gray-200 rounded-xl bg-white p-4 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 pb-2 mb-2 bg-slate-50/50 p-2 rounded-lg gap-2">
              <h4 className="text-md font-bold text-gray-800 flex items-center flex-wrap gap-2">
                <span className="bg-primary-100 text-primary-700 text-xs px-2.5 py-1 rounded-md font-bold">
                  ชีตที่ {sIdx + 1}
                </span>
                <span>
                  มาจากชีต:{" "}
                  <span className="text-primary-600 font-bold underline">
                    {sheet.sheetName}
                  </span>
                </span>
                <span className="text-sm font-normal text-gray-500">
                  ({sheet.rows.length} แถว)
                </span>
              </h4>
              {sheetErrorCount > 0 && (
                <span className="text-xs inline-flex items-center gap-1 text-red-600 font-semibold bg-red-50 px-2 py-1 rounded-md self-start sm:self-auto">
                  <TbAlertTriangle className="h-3 w-3" />
                  พบข้อผิดพลาด {sheetErrorCount} แถว
                </span>
              )}
            </div>

            <div className="overflow-x-auto border border-gray-100 rounded-lg">
              <table className="min-w-full divide-y divide-gray-200 text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      ลำดับ
                    </th>
                    {sheet.headers.map((header) => (
                      <th
                        key={header}
                        className="px-3 py-2 text-left font-semibold text-gray-700 whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                    <th className="px-3 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">
                      สถานะสินค้า
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">
                      ผลการตรวจสอบ
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">
                      ลบ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {sheet.rows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={
                        row.errors.length
                          ? "bg-red-50/80"
                          : row.isDuplicateInSystem || row.isDuplicateInFile
                            ? "bg-amber-50"
                            : ""
                      }
                    >
                      <td className="px-3 py-2 text-gray-700 font-semibold">
                        {idx + 1}
                      </td>
                      {sheet.headers.map((header) => {
                        const val = row.raw[header] || "";
                        return (
                          <td key={header} className="px-3 py-2 whitespace-nowrap">
                            {val || "-"}
                          </td>
                        );
                      })}
                      <td className="px-3 py-2">
                        {row.data.is_active ? (
                          <span className="text-green-700 font-semibold">เปิด</span>
                        ) : (
                          <span className="text-red-700 font-semibold">ปิด</span>
                        )}
                      </td>
                      <td
                        className={`px-3 py-2 whitespace-nowrap ${
                          row.errors.length
                            ? "text-red-600 font-semibold"
                            : row.isDuplicateInSystem || row.isDuplicateInFile
                              ? "text-amber-600 font-semibold"
                              : "text-green-600"
                        }`}
                      >
                        {row.errors.length
                          ? row.errors.join(", ")
                          : row.isDuplicateInSystem
                            ? "ซ้ำในระบบ"
                            : row.isDuplicateInFile
                              ? "ซ้ำในไฟล์"
                              : "พร้อมบันทึก"}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => onRemoveRow(sheet.sheetName, row.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 transition"
                        >
                          <TbTrash className="h-3.5 w-3.5" />
                          ลบ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  ) : (
    <FileDropzone
      onFileSelected={onFileSelected}
      isLoading={isParsing}
      accept=".xlsx,.xls"
      title="ลากไฟล์ Excel มาวางที่นี่"
      subtitle="หรือคลิกเพื่อเลือกไฟล์ (.xlsx, .xls)"
      loadingText="กำลังอ่านข้อมูลจากไฟล์..."
    />
  );

  const sidebarContent = hasPreview ? (
  <>
    <div className="space-y-1">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        ไฟล์
      </p>
      <p className="text-sm font-semibold text-slate-800 break-all">
        {fileName || "-"}
      </p>
    </div>
    <div className="space-y-1">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        สรุป
      </p>
      <p className="text-sm text-slate-700">
        ทั้งหมด {totalRows} แถว ใน {importSheets.length} ชีต
      </p>
      {hasErrors && (
        <p className="text-sm inline-flex items-center gap-1 text-red-600 font-semibold">
          <TbAlertTriangle className="h-4 w-4 shrink-0" />
          พบข้อผิดพลาด {errorCount} แถว
        </p>
      )}
    </div>
    <p className="text-xs text-slate-500">
      ตรวจสอบข้อมูลก่อนบันทึก แถวที่มีข้อผิดพลาดหรือซ้ำจะไม่ถูกนำเข้า
    </p>
  </>
  ) : (
    <>
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          รูปแบบไฟล์
        </p>
        <p className="text-sm text-slate-700">
          รองรับไฟล์ Excel (.xlsx, .xls) ตาม template ราคามาตรฐาน
        </p>
      </div>
      <p className="text-xs text-slate-500">
        ดาวน์โหลด template จากปุ่ม &quot;Excel Template (Preview)&quot;
        บนหน้าหลักก่อนนำเข้า
      </p>
    </>
  );

  const footerContent = hasPreview ? (
    <>
      <Button
        variant="primary"
        fullWidth
        onClick={onSubmit}
        disabled={hasErrors || totalRows === 0}
      >
        บันทึกข้อมูลที่นำเข้า
      </Button>
      <Button variant="outline" fullWidth onClick={onClear}>
        ล้างรายการ
      </Button>
    </>
  ) : undefined;

  return (
    <ImportModalShell
      title={
        hasPreview ? "ตัวอย่างข้อมูลนำเข้าจาก Excel" : "นำเข้าข้อมูลจาก Excel"
      }
      subtitle={
        hasPreview
          ? `ไฟล์: ${fileName || "-"} • ทั้งหมด ${totalRows} แถว ใน ${importSheets.length} ชีต`
          : "อัปโหลดไฟล์เพื่อตรวจสอบและนำเข้าราคามาตรฐาน"
      }
      onClose={onClose}
      mainContent={mainContent}
      sidebarContent={sidebarContent}
      footerContent={footerContent}
    />
  );
};

export default ImportPreviewModal;
