import { DateInput } from '@/features/stock/components/FormElements';
import { FormTable } from '@/components';
import type { FormColumnDefinition } from '@/components';
import { FaCar, FaCheck, FaRotate } from 'react-icons/fa6';
 
export interface InvoiceVehicle {
  id: number;
  chassis_no: string;
  model_name: string;
  invoice_no: string;
  invoice_date: string;
  invoice_issuer_name: string;
  selected: boolean;
  isSold?: boolean;
  error?: string;
}

interface RetroactiveVehicleTableProps {
  vehicles: InvoiceVehicle[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: (checked: boolean) => void;
  onUpdateField: (id: number, field: keyof InvoiceVehicle, value: string) => void;
  onCheckDuplicate?: (id: number, invoiceNo: string) => void;
  allSelected: boolean;
  onApplyAll?: () => void;
  onApplySelected?: () => void;
  someSelected?: boolean;
  selectedCount?: number;
}

const RetroactiveVehicleTable = ({
  vehicles,
  onToggleSelect,
  onToggleSelectAll,
  onUpdateField,
  onCheckDuplicate,
  allSelected,
  onApplyAll,
  onApplySelected,
  someSelected,
  selectedCount
}: RetroactiveVehicleTableProps) => {

  const columns: FormColumnDefinition<InvoiceVehicle>[] = [
    {
      header: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={(e) => onToggleSelectAll(e.target.checked)}
          className="w-5 h-5 rounded-lg accent-orange-500 cursor-pointer disabled:opacity-50"
          disabled={vehicles.every(v => v.isSold)}
        />
      ),
      width: '60px',
      align: 'center',
      render: (v) => (
        <input
          type="checkbox"
          checked={v.selected}
          onChange={() => onToggleSelect(v.id)}
          className="w-5 h-5 rounded-lg accent-orange-500 cursor-pointer disabled:opacity-50"
          disabled={v.isSold}
        />
      )
    },
    {
      header: 'เลขตัวถัง',
      render: (v) => <span className="font-semibold text-gray-800 tracking-tight">{v.chassis_no}</span>
    },
    {
      header: 'รุ่นรถ',
      render: (v) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-600">{v.model_name}</span>
          {v.isSold && <span className="px-2 py-0.5 rounded text-xs font-bold bg-gray-100 text-gray-500">ขายแล้ว</span>}
        </div>
      )
    },
    {
      header: 'เลขที่ใบกำกับภาษี',
      width: '200px',
      render: (v) => (
        <div className="py-1">
          <input
            value={v.invoice_no}
            onChange={(e) => onUpdateField(v.id, 'invoice_no', e.target.value)}
            onBlur={() => onCheckDuplicate?.(v.id, v.invoice_no)}
            className={`w-full rounded-xl border ${v.error ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500/10' : 'border-gray-100 bg-white focus:border-orange-500 focus:ring-orange-500/10'} px-4 py-2.5 text-sm font-semibold text-gray-900 outline-none transition-all shadow-sm disabled:bg-gray-50/50 disabled:text-gray-400 disabled:cursor-not-allowed`}
            placeholder="ระบุเลขที่..."
            disabled={v.isSold}
          />
          {v.error && <p className="text-xs text-red-500 font-bold mt-1.5 tracking-widest uppercase">{v.error}</p>}
        </div>
      )
    },
    {
      header: 'วันที่ใบกำกับ',
      width: '180px',
      render: (v) => (
        <div className="py-1">
          <DateInput
            value={v.invoice_date}
            onChange={(e) => onUpdateField(v.id, 'invoice_date', e.target.value)}
            disabled={v.isSold}
          />
        </div>
      )
    },
    {
      header: 'ผู้ออกใบกำกับ',
      width: '250px',
      render: (v) => (
        <div className="py-1">
          <input
            value={v.invoice_issuer_name}
            onChange={(e) => onUpdateField(v.id, 'invoice_issuer_name', e.target.value)}
            className="w-full rounded-xl border border-gray-100 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all shadow-sm disabled:bg-gray-50/50 disabled:text-gray-400 disabled:cursor-not-allowed"
            placeholder="ระบุชื่อผู้ออก..."
            disabled={v.isSold}
          />
        </div>
      )
    }
  ];

  return (
    <div className="mt-8 transition-all group/container">
      <FormTable
        title={`รายการรถ (${vehicles.length} คัน)`}
        icon={FaCar}
        columns={columns}
        data={vehicles}
        headerRight={
          <div className="flex items-center gap-3">
            <button
              onClick={onApplySelected}
              disabled={!someSelected}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FaCheck className="w-3.5 h-3.5" />
              อัปเดตเฉพาะคัน ({selectedCount})
            </button>
            <button
              onClick={onApplyAll}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white transition-all shadow-sm"
            >
              <FaRotate className="w-3.5 h-3.5" />
              อัปเดตทั้งบิล
            </button>
          </div>
        }
        footer={
          <div className="px-6 py-5 flex flex-wrap gap-8 text-sm font-semibold bg-white border-t border-gray-100">
            <div className="flex items-center gap-2">
               <span className="text-gray-400 uppercase tracking-widest text-xs font-bold">ทั้งหมด</span>
               <span className="text-gray-900 px-3 py-1 bg-gray-50 rounded-lg border border-gray-100 shadow-sm">{vehicles.length} คัน</span>
            </div>
            <div className="flex items-center gap-2">
               <span className="text-gray-400 uppercase tracking-widest text-xs font-bold">มีใบกำกับแล้ว</span>
               <span className="text-orange-600 px-3 py-1 bg-orange-50 rounded-lg border border-orange-100 shadow-sm">{vehicles.filter((v) => v.invoice_no).length} คัน</span>
            </div>
            <div className="flex items-center gap-2">
               <span className="text-gray-400 uppercase tracking-widest text-xs font-bold">ยังไม่มีข้อมูล</span>
               <span className="text-red-500 px-3 py-1 bg-red-50 rounded-lg border border-red-100 shadow-sm">{vehicles.filter((v) => !v.invoice_no).length} คัน</span>
            </div>
          </div>
        }
      />
    </div>
  );
};

export default RetroactiveVehicleTable;
