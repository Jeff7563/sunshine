/**
 * Modal: ตรวจสอบข้อมูลก่อนนำเข้า Excel
 *
 * หน้าที่:
 * - แสดงแถวที่ parse ได้แยกตาม sheet (เงินสด/เงินผ่อน)
 * - ลบแถว, แจ้ง error, ยืนยันส่งนำเข้า
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx (หลัง parse ไฟล์ Excel)
 * - Types: PdProductPriceImportPreviewSheet จาก pd_product_price
 */
import { createPortal } from "react-dom";
import { TbAlertTriangle, TbTrash, TbX } from "react-icons/tb";
import type { PdProductPriceImportPreviewSheet } from "@/regionAPI/pd/pd_product_price";

const ImportPreviewModal = ({
  isOpen,
  onClose,
  fileName,
  importSheets,
  hasErrors,
  onClear,
  onRemoveRow,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  importSheets: PdProductPriceImportPreviewSheet[];
  hasErrors: boolean;
  onClear: () => void;
  onRemoveRow: (sheetName: string, id: number) => void;
  onSubmit: () => void;
}) => {
  if (!isOpen) return null;

  const totalRows = importSheets.reduce((sum, sheet) => sum + sheet.rows.length, 0);
  const errorCount = importSheets.reduce(
    (sum, sheet) => sum + sheet.rows.filter((r) => r.errors.length).length,
    0
  );

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] overflow-hidden relative z-10 flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/80">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              ตัวอย่างข้อมูลนำเข้าจาก Excel
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              ไฟล์: <span className="font-semibold">{fileName || "-"}</span> •
              ทั้งหมด {totalRows} แถว ใน {importSheets.length} ชีต
              {hasErrors && (
                <span className="ml-2 inline-flex items-center gap-1 text-red-600 font-semibold">
                  <TbAlertTriangle className="h-4 w-4" />
                  พบข้อผิดพลาด {errorCount} แถว
                </span>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500 hover:text-gray-700"
          >
            <TbX className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50 space-y-6">
          <div className="flex items-center justify-end gap-2 bg-white p-3 rounded-xl border border-gray-150 shadow-sm sticky top-0 z-25">
            <button
              type="button"
              onClick={onClear}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 transition"
            >
              ล้างรายการ
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={hasErrors || totalRows === 0}
              className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
                hasErrors || totalRows === 0
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-primary-500 hover:bg-primary-600"
              }`}
            >
              บันทึกข้อมูลที่นำเข้า
            </button>
          </div>

          {importSheets.map((sheet, sIdx) => {
            const sheetErrorCount = sheet.rows.filter((r) => r.errors.length).length;
            return (
              <div key={sheet.sheetName || sIdx} className="space-y-2 border border-gray-200 rounded-xl bg-white p-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 pb-2 mb-2 bg-slate-50/50 p-2 rounded-lg gap-2">
                  <h4 className="text-md font-bold text-gray-800 flex items-center flex-wrap gap-2">
                    <span className="bg-primary-100 text-primary-700 text-xs px-2.5 py-1 rounded-md font-bold">
                      ชีตที่ {sIdx + 1}
                    </span>
                    <span>มาจากชีต: <span className="text-primary-600 font-bold underline">{sheet.sheetName}</span></span>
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
                          <th key={header} className="px-3 py-2 text-left font-semibold text-gray-700 whitespace-nowrap">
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
                              <span className="text-green-700 font-semibold">
                                เปิด
                              </span>
                            ) : (
                              <span className="text-red-700 font-semibold">ปิด</span>
                            )}
                          </td>
                          <td className={`px-3 py-2 whitespace-nowrap ${row.errors.length ? "text-red-600 font-semibold" : (row.isDuplicateInSystem || row.isDuplicateInFile) ? "text-amber-600 font-semibold" : "text-green-600"}`}>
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
      </div>
    </div>,
    document.body,
  );
};

export default ImportPreviewModal;
