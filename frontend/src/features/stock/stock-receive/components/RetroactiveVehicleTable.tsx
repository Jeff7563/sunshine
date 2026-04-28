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
    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-semibold text-gray-700 text-sm">รายการรถ ({vehicles.length} คัน)</h3>
          <p className="text-xs text-gray-400 mt-0.5">แก้ไขข้อมูลใบกำกับรายคันได้โดยตรงในตาราง</p>
        </div>
        <button
          onClick={onSave}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-200 transition-all"
        >
          <FaFloppyDisk className="w-3 h-3" />
          บันทึกข้อมูล
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 text-[11px] uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onToggleSelectAll(e.target.checked)}
                  className="rounded accent-accent-500 cursor-pointer"
                />
              </th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">เลขตัวถัง</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">รุ่น</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap min-w-[180px]">เลขที่ใบกำกับภาษี</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap min-w-[160px]">วันที่ใบกำกับ</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap min-w-[220px]">ผู้ออกใบกำกับ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {vehicles.map((v) => (
              <tr
                key={v.id}
                className={`transition-colors ${v.selected ? 'bg-accent-50/60' : 'hover:bg-gray-50'}`}
              >
                <td className="px-4 py-2.5">
                  <input
                    type="checkbox"
                    checked={v.selected}
                    onChange={() => onToggleSelect(v.id)}
                    className="rounded accent-accent-500 cursor-pointer"
                  />
                </td>
                <td className="px-4 py-2.5">
                  <span className="font-mono text-xs font-medium text-gray-800">{v.chassis_no}</span>
                </td>
                <td className="px-4 py-2.5">
                  <span className="text-gray-700">{v.model_name}</span>
                </td>
                <td className="px-4 py-2">
                  <input
                    value={v.invoice_no}
                    onChange={(e) => onUpdateField(v.id, 'invoice_no', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs focus:border-accent-400 focus:ring-1 focus:ring-accent-100 outline-none transition-all"
                    placeholder="เลขที่ใบกำกับ"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    type="date"
                    value={v.invoice_date}
                    onChange={(e) => onUpdateField(v.id, 'invoice_date', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs focus:border-accent-400 focus:ring-1 focus:ring-accent-100 outline-none transition-all"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    value={v.invoice_issuer_name}
                    onChange={(e) => onUpdateField(v.id, 'invoice_issuer_name', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs focus:border-accent-400 focus:ring-1 focus:ring-accent-100 outline-none transition-all"
                    placeholder="ชื่อผู้ออกใบกำกับ"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-4 text-xs text-gray-500">
        <span>ทั้งหมด: <strong className="text-gray-700">{vehicles.length}</strong> คัน</span>
        <span>มีใบกำกับแล้ว: <strong className="text-emerald-600">{vehicles.filter((v) => v.invoice_no).length}</strong> คัน</span>
        <span>ยังไม่มีใบกำกับ: <strong className="text-red-500">{vehicles.filter((v) => !v.invoice_no).length}</strong> คัน</span>
      </div>
    </section>
  );
};

export default RetroactiveVehicleTable;
