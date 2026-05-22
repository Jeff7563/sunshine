
import { DateInput } from '@/features/stock/components/FormElements';
 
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
}

const RetroactiveVehicleTable = ({
  vehicles,
  onToggleSelect,
  onToggleSelectAll,
  onUpdateField,
  onCheckDuplicate,
  allSelected
}: RetroactiveVehicleTableProps) => {
  return (
    <section className="mt-12 transition-all group/container">
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800 tracking-tight">รายการรถ ({vehicles.length} คัน)</h3>
          <p className="text-sm font-semibold text-gray-500 mt-0.5">สามารถแก้ไขข้อมูลใบกำกับรายคันได้โดยตรงในตาราง</p>
        </div>
      </div>

      <div className="overflow-x-auto relative z-10 border border-gray-100 rounded-xl shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-widest border-b border-gray-100">
            <tr>
              <th className="px-6 py-5 w-12 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onToggleSelectAll(e.target.checked)}
                  className="w-5 h-5 rounded-lg accent-orange-500 cursor-pointer disabled:opacity-50"
                  disabled={vehicles.every(v => v.isSold)}
                />
              </th>
              <th className="px-6 py-5 whitespace-nowrap">เลขตัวถัง</th>
              <th className="px-6 py-5 whitespace-nowrap">รุ่นรถ</th>
              <th className="px-6 py-5 whitespace-nowrap min-w-[200px]">เลขที่ใบกำกับภาษี</th>
              <th className="px-6 py-5 whitespace-nowrap min-w-[180px]">วันที่ใบกำกับ</th>
              <th className="px-6 py-5 whitespace-nowrap min-w-[250px]">ผู้ออกใบกำกับ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {vehicles.map((v) => (
              <tr
                key={v.id}
                className={`transition-all  border-b border-gray-50 last:border-0 ${v.selected ? 'bg-orange-50/60' : 'hover:bg-gray-50/80'}`}
              >
                <td className="px-6 py-4 align-top text-center pt-6">
                  <input
                    type="checkbox"
                    checked={v.selected}
                    onChange={() => onToggleSelect(v.id)}
                    className="w-5 h-5 rounded-lg accent-orange-500 cursor-pointer disabled:opacity-50"
                    disabled={v.isSold}
                  />
                </td>
                <td className="px-6 py-4 align-top pt-6">
                  <span className="text-sm font-semibold text-gray-800 tracking-tight">{v.chassis_no}</span>
                </td>
                <td className="px-6 py-4 align-top pt-6">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-600">{v.model_name}</span>
                    {v.isSold && <span className="px-2 py-0.5 rounded text-xs font-bold bg-gray-100 text-gray-500">ขายแล้ว</span>}
                  </div>
                </td>
                <td className="px-6 py-4 align-top">
                  <input
                    value={v.invoice_no}
                    onChange={(e) => onUpdateField(v.id, 'invoice_no', e.target.value)}
                    onBlur={() => onCheckDuplicate?.(v.id, v.invoice_no)}
                    className={`w-full rounded-xl border ${v.error ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500/10' : 'border-gray-100 bg-white focus:border-orange-500 focus:ring-orange-500/10'} px-4 py-2.5 text-sm font-semibold text-gray-900 outline-none transition-all shadow-sm disabled:bg-gray-50/50 disabled:text-gray-400 disabled:cursor-not-allowed`}
                    placeholder="ระบุเลขที่..."
                    disabled={v.isSold}
                  />
                  {v.error && <p className="text-xs text-red-500 font-bold mt-1.5 tracking-widest uppercase">{v.error}</p>}
                </td>
                <td className="px-6 py-4 align-top">
                  <DateInput
                    value={v.invoice_date}
                    onChange={(e) => onUpdateField(v.id, 'invoice_date', e.target.value)}
                    disabled={v.isSold}
                  />
                </td>
                <td className="px-6 py-4 align-top">
                  <input
                    value={v.invoice_issuer_name}
                    onChange={(e) => onUpdateField(v.id, 'invoice_issuer_name', e.target.value)}
                    className="w-full rounded-xl border border-gray-100 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all shadow-sm disabled:bg-gray-50/50 disabled:text-gray-400 disabled:cursor-not-allowed"
                    placeholder="ระบุชื่อผู้ออก..."
                    disabled={v.isSold}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="pt-6 flex flex-wrap gap-10 text-sm font-semibold">
        <div className="flex items-center gap-2">
           <span className="text-gray-400 uppercase tracking-widest text-xs font-bold">ทั้งหมด</span>
           <span className="text-gray-900 px-3 py-1 bg-white rounded-lg border border-gray-100 shadow-sm">{vehicles.length} คัน</span>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-gray-400 uppercase tracking-widest text-xs font-bold">มีใบกำกับแล้ว</span>
           <span className="text-orange-600 px-3 py-1 bg-white rounded-lg border border-orange-100 shadow-sm">{vehicles.filter((v) => v.invoice_no).length} คัน</span>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-gray-400 uppercase tracking-widest text-xs font-bold">ยังไม่มีข้อมูล</span>
           <span className="text-red-500 px-3 py-1 bg-white rounded-lg border border-red-100 shadow-sm">{vehicles.filter((v) => !v.invoice_no).length} คัน</span>
        </div>
      </div>
    </section>
  );
};

export default RetroactiveVehicleTable;
