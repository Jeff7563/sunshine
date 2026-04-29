import { FaFloppyDisk } from 'react-icons/fa6';

export interface InvoiceVehicle {
  id: number;
  chassis_no: string;
  model_name: string;
  invoice_no: string;
  invoice_date: string;
  invoice_issuer_name: string;
  selected: boolean;
}

interface RetroactiveVehicleTableProps {
  vehicles: InvoiceVehicle[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: (checked: boolean) => void;
  onUpdateField: (id: number, field: keyof InvoiceVehicle, value: string) => void;
  onSave: () => void;
  allSelected: boolean;
}

const RetroactiveVehicleTable = ({
  vehicles,
  onToggleSelect,
  onToggleSelectAll,
  onUpdateField,
  onSave,
  allSelected
}: RetroactiveVehicleTableProps) => {
  return (
    <section className="rounded-[40px] border border-slate-100 bg-white overflow-hidden">
      <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between flex-wrap gap-4 bg-slate-50/30">
        <div>
          <h3 className="font-bold text-slate-900 text-[17px] tracking-tight">รายการรถ ({vehicles.length} คัน)</h3>
          <p className="text-[12px] font-bold text-slate-400 mt-1">สามารถแก้ไขข้อมูลใบกำกับรายคันได้โดยตรงในตาราง</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-100/50 text-slate-500 text-[11px] font-bold uppercase tracking-[0.15em]">
            <tr>
              <th className="px-6 py-5 w-12 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onToggleSelectAll(e.target.checked)}
                  className="w-5 h-5 rounded-lg accent-indigo-600 cursor-pointer"
                />
              </th>
              <th className="px-6 py-5 whitespace-nowrap">เลขตัวถัง</th>
              <th className="px-6 py-5 whitespace-nowrap">รุ่นรถ</th>
              <th className="px-6 py-5 whitespace-nowrap min-w-[200px]">เลขที่ใบกำกับภาษี</th>
              <th className="px-6 py-5 whitespace-nowrap min-w-[180px]">วันที่ใบกำกับ</th>
              <th className="px-6 py-5 whitespace-nowrap min-w-[250px]">ผู้ออกใบกำกับ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {vehicles.map((v) => (
              <tr
                key={v.id}
                className={`transition-all duration-200 ${v.selected ? 'bg-indigo-50/40' : 'hover:bg-slate-50/80'}`}
              >
                <td className="px-6 py-4 text-center">
                  <input
                    type="checkbox"
                    checked={v.selected}
                    onChange={() => onToggleSelect(v.id)}
                    className="w-5 h-5 rounded-lg accent-indigo-600 cursor-pointer"
                  />
                </td>
                <td className="px-6 py-4">
                  <span className="font-mono text-[14px] font-bold text-slate-800 tracking-tight">{v.chassis_no}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-[14px] font-bold text-slate-600">{v.model_name}</span>
                </td>
                <td className="px-6 py-4">
                  <input
                    value={v.invoice_no}
                    onChange={(e) => onUpdateField(v.id, 'invoice_no', e.target.value)}
                    className="w-full rounded-xl border border-slate-100 bg-white px-4 py-2.5 text-[14px] font-bold text-slate-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                    placeholder="ระบุเลขที่..."
                  />
                </td>
                <td className="px-6 py-4">
                  <input
                    type="date"
                    value={v.invoice_date}
                    onChange={(e) => onUpdateField(v.id, 'invoice_date', e.target.value)}
                    className="w-full rounded-xl border border-slate-100 bg-white px-4 py-2.5 text-[14px] font-bold text-slate-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                  />
                </td>
                <td className="px-6 py-4">
                  <input
                    value={v.invoice_issuer_name}
                    onChange={(e) => onUpdateField(v.id, 'invoice_issuer_name', e.target.value)}
                    className="w-full rounded-xl border border-slate-100 bg-white px-4 py-2.5 text-[14px] font-bold text-slate-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                    placeholder="ระบุชื่อผู้ออก..."
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100 flex flex-wrap gap-10 text-[13px] font-bold">
        <div className="flex items-center gap-2">
           <span className="text-slate-400 uppercase tracking-widest text-[11px]">ทั้งหมด</span>
           <span className="text-slate-900 px-3 py-1 bg-white rounded-lg border border-slate-100">{vehicles.length} คัน</span>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-slate-400 uppercase tracking-widest text-[11px]">มีใบกำกับแล้ว</span>
           <span className="text-emerald-600 px-3 py-1 bg-white rounded-lg border border-slate-100">{vehicles.filter((v) => v.invoice_no).length} คัน</span>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-slate-400 uppercase tracking-widest text-[11px]">ยังไม่มีข้อมูล</span>
           <span className="text-rose-500 px-3 py-1 bg-white rounded-lg border border-slate-100">{vehicles.filter((v) => !v.invoice_no).length} คัน</span>
        </div>
      </div>
    </section>
  );
};

export default RetroactiveVehicleTable;
