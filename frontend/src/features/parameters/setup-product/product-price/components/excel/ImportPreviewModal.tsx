import { createPortal } from "react-dom";
import { TbAlertTriangle, TbTrash, TbX } from "react-icons/tb";
import type { ImportPreviewRow } from "../../types";

const formatPriceWithDecimal = (price: number | null | undefined) =>
  Number.isFinite(price)
    ? Number(price).toLocaleString("th-TH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "";

const VAT_RATE = 0.07;

const ImportPreviewModal = ({
  isOpen,
  onClose,
  fileName,
  previewRows,
  hasErrors,
  onClear,
  onRemoveRow,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  previewRows: ImportPreviewRow[];
  hasErrors: boolean;
  onClear: () => void;
  onRemoveRow: (id: number) => void;
  onSubmit: () => void;
}) => {
  if (!isOpen) return null;

  const errorCount = previewRows.filter((r) => r.errors.length).length;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-auto overflow-hidden relative z-10 flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/80">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              ตัวอย่างข้อมูลนำเข้าจาก Excel
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              ไฟล์: <span className="font-semibold">{fileName || "-"}</span> •
              ทั้งหมด {previewRows.length} แถว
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

        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50 space-y-4">
          <div className="flex items-center justify-end gap-2">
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
              disabled={hasErrors || previewRows.length === 0}
              className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
                hasErrors || previewRows.length === 0
					? "bg-gray-300 cursor-not-allowed"
					: "bg-primary-500 hover:bg-primary-600"
              }`}
            >
              บันทึกข้อมูลที่นำเข้า
            </button>
          </div>

          <div className="overflow-x-auto border border-gray-200 rounded-xl bg-white">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ลำดับ
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ประเภทสินค้า
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ยี่ห้อ
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    รุ่น
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    สี
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    สไตล์
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ขนาด
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ประเภทการขาย
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ราคาทุนไม่รวม VAT
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ราคาทุน (รวม VAT)
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ราคาขายรวม VAT
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ราคาขาย (ไม่รวม VAT)
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    หมายเหตุ
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    สถานะ
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    errors
                  </th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">
                    ลบ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {previewRows.map((row, idx) => (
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
                    <td className="px-3 py-2">{row.raw.productType || "-"}</td>
                    <td className="px-3 py-2">{row.raw.brand || "-"}</td>
                    <td className="px-3 py-2">{row.raw.model || "-"}</td>
                    <td className="px-3 py-2">{row.raw.color || "-"}</td>
                    <td className="px-3 py-2">{row.raw.design || "-"}</td>
                    <td className="px-3 py-2">{row.raw.size || "-"}</td>
                    <td className="px-3 py-2">{row.raw.salesType || "-"}</td>
                    <td className="px-3 py-2">
                      {Number.isFinite(row.data.cost_exclude_vat as number)
                        ? formatPriceWithDecimal(
                            row.data.cost_exclude_vat as number,
                          )
                        : row.raw.costExcludeVat || "-"}
                    </td>
                    <td className="px-3 py-2">
                      {Number.isFinite(row.data.cost_exclude_vat as number)
                        ? formatPriceWithDecimal(
                            (row.data.cost_exclude_vat as number) * (1 + VAT_RATE),
                          )
                        : "-"}
                    </td>
                    <td className="px-3 py-2">
                      {Number.isFinite(row.data.sale_include_vat as number)
                        ? formatPriceWithDecimal(
                            row.data.sale_include_vat as number,
                          )
                        : row.raw.saleIncludeVat || "-"}
                    </td>
                    <td className="px-3 py-2">
                      {Number.isFinite(row.data.sale_include_vat as number)
                        ? formatPriceWithDecimal(
                            (row.data.sale_include_vat as number) / (1 + VAT_RATE),
                          )
                        : "-"}
                    </td>
                    <td className="px-3 py-2">{row.raw.remark || "-"}</td>
                    <td className="px-3 py-2">
                      {row.raw.isActive.toLowerCase().includes("เปิด") || row.raw.isActive === "true" || row.raw.isActive === "1" ? (
                        <span className="text-green-700 font-semibold">
                          เปิด
                        </span>
                      ) : (
                        <span className="text-red-700 font-semibold">ปิด</span>
                      )}
                    </td>
                    <td className={`px-3 py-2 ${row.errors.length ? "text-red-600" : (row.isDuplicateInSystem || row.isDuplicateInFile) ? "text-amber-600 font-semibold" : "text-green-600"}`}>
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
                        onClick={() => onRemoveRow(row.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                      >
                        <TbTrash className="h-4 w-4" />
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ImportPreviewModal;

