import { FaPlus, FaTrash, FaFileLines, FaRegFileExcel, FaPrint } from 'react-icons/fa6';
import type { RepairLineFormData } from '../types';

interface RepairPartsTableProps {
  repairLines: RepairLineFormData[];
  setRepairLines: (lines: RepairLineFormData[]) => void;
  vatRate: number;
}

const RepairPartsTable = ({
  repairLines,
  setRepairLines,
  vatRate
}: RepairPartsTableProps) => {
  const totalCostBeforeVat = repairLines.reduce((s, l) => s + (l.quantity * (l.unit_cost || 0)), 0);
  const vatAmount = Math.round(totalCostBeforeVat * (vatRate / 100) * 100) / 100;
  const netTotal = totalCostBeforeVat + vatAmount;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
          <span className="font-bold text-sm text-gray-700 flex items-center gap-2 italic">
            <div className="w-1.5 h-4 bg-accent-500 rounded-full"></div>
            ตารางรายการอะไหล่และค่าแรง (item_name, quantity, unit_cost)
          </span>
          <button onClick={() => setRepairLines([...repairLines, { item_name: '', quantity: 1, unit_cost: 0 }])}
            className="bg-accent-50 text-accent-600 hover:bg-accent-100 px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95">
            <FaPlus className="w-2.5 h-2.5" /> เพิ่มรายการใหม่
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100/80 text-gray-700 text-xs uppercase font-black tracking-widest border-b border-gray-200">
              <tr>
                <th className="px-6 py-5 w-16 text-center">ลำดับ</th>
                <th className="px-4 py-5 min-w-[220px]">รายการสินค้า</th>
                <th className="px-4 py-5 text-center w-28">จำนวน</th>
                <th className="px-4 py-5 text-right w-32">ทุน/หน่วย</th>
                <th className="px-4 py-5 text-right w-44 text-accent-600">ภาษี ({vatRate}%)</th>
                <th className="px-6 py-5 text-right w-40">ราคารวมภาษี</th>
                <th className="w-16 text-center text-gray-400">ลบ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 italic-placeholder">
              {repairLines.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-20 text-center text-gray-500 font-bold bg-gray-50/20">ยังไม่มีรายการอะไหล่และค่าแรงใน JOB นี้</td></tr>
              ) : (
                repairLines.map((line, idx) => {
                  const subTotal = line.quantity * (line.unit_cost || 0);
                  const lineVat = subTotal * (vatRate / 100);
                  const lineTotal = subTotal + lineVat;

                  return (
                    <tr key={idx} className="hover:bg-accent-50/5 transition-all group">
                      <td className="px-6 py-5 text-center text-gray-400 text-sm font-black">{idx + 1}</td>
                      <td className="px-4">
                        <input type="text" value={line.item_name}
                          onChange={e => setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, item_name: e.target.value } : l))}
                          className="w-full border-none p-0 focus:ring-0 text-base font-bold text-gray-800 bg-transparent placeholder:text-gray-300"
                          placeholder="ระบุรายการสินค้า..." />
                      </td>
                      <td className="px-4">
                        <input type="number" value={line.quantity}
                          onChange={e => setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, quantity: Number(e.target.value) } : l))}
                          className="w-full border-none p-0 text-center focus:ring-0 text-base font-black text-gray-900 bg-transparent" />
                      </td>
                      <td className="px-4">
                        <input type="number" value={line.unit_cost || ''}
                          onChange={e => setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, unit_cost: Number(e.target.value) } : l))}
                          className="w-full border-none p-0 text-right focus:ring-0 text-base text-accent-600 font-black bg-transparent placeholder:text-accent-200"
                          placeholder="0.00" />
                      </td>
                      <td className="px-4 text-right font-bold text-accent-500 tabular-nums text-sm">{lineVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 text-right font-black text-gray-900 bg-gray-50/50 tabular-nums text-base">{lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="text-center">
                        <button onClick={() => setRepairLines(repairLines.filter((_, i) => i !== idx))}
                          className="text-gray-300 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all">
                          <FaTrash className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <label className="text-xs font-black text-gray-600 uppercase tracking-widest flex items-center gap-2">
            <FaFileLines className="text-accent-500 w-4 h-4" /> หมายเหตุ / รายละเอียดเพิ่มเติม (Remarks)
          </label>
          <textarea className="w-full h-32 rounded-2xl border-2 border-gray-200 p-4 text-base focus:ring-accent-500 focus:border-accent-500 transition-all placeholder:text-gray-300 font-medium" placeholder="ระบุอาการรถ หรือรายการส่งเคลมเพิ่มเติม..."></textarea>

          <div className="flex gap-2 pt-2">
            <button className="px-5 py-2.5 rounded-xl bg-white text-gray-700 text-xs font-black uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center gap-2.5 border-2 border-gray-100 shadow-sm active:scale-95">
              <FaRegFileExcel className="text-green-600 w-4 h-4" /> EXPORT TO EXCEL
            </button>
            <button className="px-5 py-2.5 rounded-xl bg-white text-gray-700 text-xs font-black uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center gap-2.5 border-2 border-gray-100 shadow-sm active:scale-95">
              <FaPrint className="text-blue-500 w-4 h-4" /> พิมพ์แบบฟอร์ม (Form)
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-8 border-2 border-gray-100 space-y-5 shadow-xl shadow-gray-100/50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-50 rounded-full -mr-16 -mt-16 opacity-40 group-hover:scale-110 transition-transform duration-500"></div>
            <div className="flex justify-between text-xs font-black text-gray-500 uppercase tracking-widest relative"><span>ราคาทุนก่อนภาษี</span><span className="text-gray-900 tabular-nums font-black text-base">{totalCostBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span></div>
            <div className="flex justify-between text-xs font-black text-accent-600 uppercase tracking-widest relative"><span>ภาษี ({vatRate}%)</span><span className="text-accent-700 tabular-nums font-black text-base">{vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span></div>
            <div className="border-t-2 border-dashed border-gray-100 pt-5 relative">
              <div className="flex justify-between flex-col">
                <span className="text-xs font-black text-gray-800 uppercase tracking-widest mb-2">ราคาต้นทุนรวมภาษี (สุทธิ)</span>
                <div className="flex items-baseline justify-between w-full">
                  <span className="text-3xl font-black text-accent-500 tabular-nums leading-none tracking-tighter">{netTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                  <span className="text-xs font-black text-gray-300 ml-2 uppercase tracking-widest">THB</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairPartsTable;
