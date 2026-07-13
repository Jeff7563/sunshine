import { TbSettings, TbTrash } from 'react-icons/tb';
import type { StockTableColumnDef } from '@/features/stock/components/dashboard';
import type { ReceiveVehicleItem } from '@/regionAPI/st/st_stock_receive/types';
import type { ImportPreviewItem } from '@/regionAPI/st/st_stock_receive/utils/importValidation';

export const EDITABLE_FIELDS: { key: keyof ReceiveVehicleItem; label: string; className?: string }[] = [
  { key: 'chassis_no', label: 'เลขตัวถัง', className: 'uppercase font-medium' },
  { key: 'engine_no', label: 'เลขเครื่อง', className: 'uppercase' },
  { key: 'brand', label: 'ยี่ห้อ' },
  { key: 'model_desc', label: 'รุ่นสินค้าย่อย' },
  { key: 'type_code', label: 'แบบ' },
  { key: 'color', label: 'สีรถ' },
  { key: 'invoice_no', label: 'เลข Invoice' },
  { key: 'tax_invoice_no', label: 'เลขใบกำกับ', className: 'font-semibold text-indigo-700' },
];

export const IMPORT_PREVIEW_ALL_COLUMN_KEYS = ['index', ...EDITABLE_FIELDS.map((f) => f.key as string), 'status', 'actions'];
export const IMPORT_PREVIEW_DEFAULT_VISIBLE_KEYS = [...IMPORT_PREVIEW_ALL_COLUMN_KEYS];

export type MissingSetupTarget = { type: 'brand' | 'model' | 'color'; name: string; brandName?: string };

/** เจอ error แถวไหนเป็น "ไม่พบยี่ห้อ/รุ่น/สี ในระบบ" ให้คืน type+ค่าที่พิมพ์มา เพื่อเปิด Quick Add ตรงจุดได้เลย */
export const getMissingSetup = (item: ImportPreviewItem): MissingSetupTarget | null => {
  const errs = item.importErrors ?? [];
  if (errs.some((e) => e.startsWith('ไม่พบยี่ห้อ'))) {
    return { type: 'brand', name: (item.brand || '').trim() };
  }
  if (errs.some((e) => e.startsWith('ไม่พบรุ่น'))) {
    return { type: 'model', name: (item.model_desc || '').trim(), brandName: (item.brand || '').trim() };
  }
  if (errs.some((e) => e.startsWith('ไม่พบสี'))) {
    return { type: 'color', name: (item.color || '').trim(), brandName: (item.brand || '').trim() };
  }
  return null;
};

interface GetImportPreviewColumnsParams {
  selectedRowIds: Set<number>;
  expandedErrorRows: Set<number>;
  onEditCell: (id: number, field: keyof ReceiveVehicleItem, value: string) => void;
  onToggleErrorRow: (id: number) => void;
  onDeleteRow: (id: number) => void;
  onOpenSetup: (target: MissingSetupTarget) => void;
}

export const getImportPreviewColumns = ({
  selectedRowIds,
  expandedErrorRows,
  onEditCell,
  onToggleErrorRow,
  onDeleteRow,
  onOpenSetup,
}: GetImportPreviewColumnsParams): StockTableColumnDef<ImportPreviewItem>[] => [
  {
    key: 'index',
    header: '#',
    align: 'center',
    width: '40px',
    sortable: false,
    render: (item, index) => {
      const isSelected = selectedRowIds.has(item.id);
      return (
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-bold ${
            isSelected ? 'bg-primary-500 text-white' : 'text-slate-400'
          }`}
        >
          {(index ?? 0) + 1}
        </span>
      );
    },
  },
  ...EDITABLE_FIELDS.map((f) => ({
    key: f.key as string,
    header: f.label,
    render: (item: ImportPreviewItem) => {
      const cellVal = String(item[f.key] ?? '');
      return (
        <input
          type="text"
          value={cellVal}
          onChange={(e) => onEditCell(item.id, f.key, e.target.value)}
          onClick={(e) => e.stopPropagation()}
          size={Math.max(cellVal.length + 1, f.label.length)}
          className={`px-1 py-0.5 rounded border-0 hover:bg-slate-50 focus:bg-white focus:border focus:border-primary-400 focus:ring-0 outline-none bg-transparent text-xs ${f.className || ''}`}
        />
      );
    },
  })),
  {
    key: 'status',
    header: 'สถานะ',
    sortable: false,
    render: (item) => {
      const errs = item.importErrors ?? (item.importError ? [item.importError] : []);
      if (errs.length === 0) {
        return <span className="text-green-600 font-bold text-[11px]">พร้อมนำเข้า</span>;
      }
      const isExpanded = expandedErrorRows.has(item.id);
      // ถ้ามี error เดียว หรือกดกางแล้ว -> แสดงทุกบรรทัด, ไม่งั้นแสดงแค่บรรทัดแรก
      const shown = errs.length === 1 || isExpanded ? errs : errs.slice(0, 1);
      const missing = getMissingSetup(item);
      return (
        <div className="flex flex-col gap-0.5">
          {shown.map((err, i) => (
            <span key={i} className="text-red-600 font-bold text-[11px] leading-tight">
              {err}
            </span>
          ))}
          {errs.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleErrorRow(item.id);
              }}
              className="self-start text-[11px] font-semibold text-primary-600 hover:text-primary-700 hover:underline mt-0.5"
            >
              {isExpanded ? 'ย่อ' : `ดูเพิ่มเติม (+${errs.length - 1})`}
            </button>
          )}
          {missing && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenSetup(missing);
              }}
              className="self-start flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded px-1.5 py-0.5 mt-0.5"
            >
              <TbSettings size={12} />
              ตั้งค่า{missing.type === 'brand' ? 'ยี่ห้อ' : missing.type === 'model' ? 'รุ่น' : 'สี'}
            </button>
          )}
        </div>
      );
    },
  },
  {
    key: 'actions',
    header: 'ลบ',
    align: 'center',
    width: '40px',
    sortable: false,
    render: (item) => (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDeleteRow(item.id);
        }}
        className="p-0.5 text-rose-500 hover:bg-rose-50 rounded transition-colors"
        title="ลบแถว"
      >
        <TbTrash size={14} />
      </button>
    ),
  },
];
