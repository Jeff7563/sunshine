/**
 * Modal: ตัวอย่าง template Excel ก่อนดาวน์โหลด
 *
 * หน้าที่:
 * - แสดงตัวอย่าง sheet เงินสด / เงินผ่อน ตามโหมดที่เลือก
 * - ปุ่มดาวน์โหลดไฟล์ .xlsx จริง
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx (ปุ่มดาวน์โหลด template)
 * - Template: @/regionAPI/pd/pd_product_price/utils/excelTemplates
 */
import { createPortal } from "react-dom";
import { TbX } from "react-icons/tb";
import type { TemplateDownloadMode } from '@/regionAPI/pd/pd_product_price/utils/excelTemplates';
import {
  CASH_TEMPLATE_HEADERS,
  CASH_TEMPLATE_SHEET_NAME,
  CASH_TEMPLATE_TITLE,
  FINANCE_HEADERS,
  FINANCE_TEMPLATE_SHEET_NAME,
  FINANCE_TEMPLATE_TITLE,
} from '@/regionAPI/pd/pd_product_price/utils/excelTemplates';

const CASH_TEMPLATE_SAMPLE_ROWS: any[][] = [
  ["รถจักรยานยนต์", "Honda", "Wave 110i", "สตาร์ทมือ ล้อแม็ก", 44500],
  ["รถจักรยานยนต์", "Yamaha", "Grand Filano", "Hybrid ABS", 68900],
  ["รถจักรยานยนต์", "Honda", "Scoopy", "Urban", 52800],
];

const FINANCE_TEMPLATE_SAMPLE_ROWS: any[][] = [
  [
    "รถจักรยานยนต์",
    "Honda",
    "Wave 110i",
    "สตาร์ทมือ ล้อแม็ก",
    52000,
    5000,
    5000,
    9.62,
    47000,
    0.0107,
    2175,
    0.24,
    5000,
    47000,
    0.0109,
    1575,
    0.0112,
    1250,
    0.0113,
    1185,
    950,
  ],
  [
    "รถจักรยานยนต์",
    "Yamaha",
    "Grand Filano",
    "Hybrid ABS",
    75000,
    10000,
    10000,
    13.33,
    65000,
    0.0107,
    3020,
    0.26,
    10000,
    65000,
    0.0109,
    2170,
    0.0112,
    1735,
    0.0113,
    1650,
    1200,
  ],
  [
    "รถจักรยานยนต์",
    "Honda",
    "PCX 160",
    "Standard",
    98000,
    15000,
    15000,
    15.31,
    83000,
    0.0107,
    3850,
    0.27,
    15000,
    83000,
    0.0109,
    2765,
    0.0112,
    2210,
    0.0113,
    2105,
    1500,
  ],
];

const cashPreviewAoa: any[][] = [
  [CASH_TEMPLATE_TITLE, "", "", "", ""],
  [...CASH_TEMPLATE_HEADERS],
  ...CASH_TEMPLATE_SAMPLE_ROWS,
];

const financePreviewAoa: any[][] = [
  [FINANCE_TEMPLATE_TITLE, ...Array(FINANCE_HEADERS.length - 1).fill("")],
  [...FINANCE_HEADERS],
  ...FINANCE_TEMPLATE_SAMPLE_ROWS,
];

const Cell = ({ value, header }: { value: any; header?: boolean }) => (
  <td
    className={`px-3 py-2 whitespace-nowrap ${
      header ? "font-semibold text-gray-800 bg-gray-50" : "text-gray-700"
    }`}
  >
    {value === "" || value === null || value === undefined
      ? ""
      : String(value)}
  </td>
);

const PreviewTable = ({
  aoa,
  headerRowIndex,
}: {
  aoa: any[][];
  headerRowIndex: number;
}) => (
  <div className="overflow-x-auto">
    <table className="min-w-full divide-y divide-gray-200 text-sm">
      <tbody className="divide-y divide-gray-100">
        {aoa.slice(0, 6).map((row, rIdx) => (
          <tr key={rIdx}>
            {row.map((cell: any, cIdx: number) => (
              <Cell
                key={`${rIdx}-${cIdx}`}
                value={cell}
                header={rIdx === headerRowIndex}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const SheetPreviewCard = ({
  name,
  aoa,
  headerRowIndex,
}: {
  name: string;
  aoa: any[][];
  headerRowIndex: number;
}) => (
  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
    <div className="px-4 py-3 border-b border-gray-100">
      <div className="font-bold text-gray-800">{name}</div>
    </div>
    <PreviewTable aoa={aoa} headerRowIndex={headerRowIndex} />
  </div>
);

const ExcelTemplatePreviewModal = ({
  isOpen,
  onClose,
  onDownload,
}: {
  isOpen: boolean;
  onClose: () => void;
  onDownload: (mode: TemplateDownloadMode) => void;
}) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl overflow-hidden relative z-10 flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/80">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              ตัวอย่าง Excel 
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              ตัวอย่างการป้อนข้อมูลใน Excel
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
          <SheetPreviewCard
            name={CASH_TEMPLATE_SHEET_NAME}
            aoa={cashPreviewAoa}
            headerRowIndex={1}
          />
          <SheetPreviewCard
            name={FINANCE_TEMPLATE_SHEET_NAME}
            aoa={financePreviewAoa}
            headerRowIndex={1}
          />
        </div>

        <div className="p-5 border-t border-gray-100 flex items-center justify-end gap-2 bg-white">
          <button
            onClick={onClose}
            type="button"
            className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 border border-gray-200 rounded-xl transition-colors active:scale-95"
          >
            ปิด
          </button>
          <button
            onClick={() => onDownload("cash")}
            type="button"
            className="px-4 py-2 text-sm font-semibold text-gray-800 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors active:scale-95"
          >
            Download Cash
          </button>
          <button
            onClick={() => onDownload("finance")}
            type="button"
            className="px-4 py-2 text-sm font-semibold text-gray-800 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors active:scale-95"
          >
            Download Finance
          </button>
          <button
            onClick={() => onDownload("all")}
            type="button"
            className="px-5 py-2 text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-xl transition-colors active:scale-95"
          >
            Download ทั้งหมด (2 Sheets)
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ExcelTemplatePreviewModal;
