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
            ตารางรายการอะไหล่
          </span>
          <button onClick={() => setRepairLines([...repairLines, { item_name: '', quantity: 1, unit_cost: 0 }])}
            className="bg-accent-50 text-accent-600 hover:bg-accent-100 px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95">
            <FaPlus className="w-2.5 h-2.5" /> เพิ่มรายการใหม่
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold text-center w-16">ลำดับ</th>
                <th className="px-4 py-4 font-bold min-w-[220px]">รายการสินค้า</th>
                <th className="px-4 py-4 font-bold text-center w-28">จำนวน</th>
                <th className="px-4 py-4 font-bold text-right w-32">ทุน/หน่วย</th>
                <th className="px-4 py-4 font-bold text-right w-44">ภาษี ({vatRate}%)</th>
                <th className="px-6 py-4 font-bold text-right w-40">ราคารวมภาษี</th>
                <th className="w-16 text-center font-bold text-gray-400">ลบ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {repairLines.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400">ยังไม่มีรายการอะไหล่และค่าแรงใน JOB นี้</td></tr>
              ) : (
                repairLines.map((line, idx) => {
                  const subTotal = line.quantity * (line.unit_cost || 0);
                  const lineVat = subTotal * (vatRate / 100);
                  const lineTotal = subTotal + lineVat;

                  return (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 text-center text-gray-500">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <input type="text" value={line.item_name}
                          onChange={e => setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, item_name: e.target.value } : l))}
                          className="w-full px-3 py-1.5 border border-transparent hover:border-gray-200 focus:border-accent-400 focus:ring-1 focus:ring-accent-400 rounded text-sm text-gray-800 bg-transparent focus:bg-white transition-all placeholder:text-gray-300"
                          placeholder="ระบุรายการสินค้า..." />
                      </td>
                      <td className="px-4 py-3">
                        <input type="number" value={line.quantity}
                          onChange={e => setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, quantity: Number(e.target.value) } : l))}
                          className="w-full px-3 py-1.5 border border-transparent hover:border-gray-200 focus:border-accent-400 focus:ring-1 focus:ring-accent-400 rounded text-center text-sm font-medium text-gray-900 bg-transparent focus:bg-white transition-all" />
                      </td>
                      <td className="px-4 py-3">
                        <input type="number" value={line.unit_cost || ''}
                          onChange={e => setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, unit_cost: Number(e.target.value) } : l))}
                          className="w-full px-3 py-1.5 border border-transparent hover:border-gray-200 focus:border-accent-400 focus:ring-1 focus:ring-accent-400 rounded text-right text-sm font-medium text-gray-900 bg-transparent focus:bg-white transition-all placeholder:text-gray-300"
                          placeholder="0.00" />
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-600 tabular-nums">{lineVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-3 text-right font-bold text-gray-900 bg-gray-50/30 tabular-nums">{lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="text-center py-3">
                        <button onClick={() => setRepairLines(repairLines.filter((_, i) => i !== idx))}
                          className="text-gray-400 hover:text-red-500 p-1.5 rounded hover:bg-red-50 transition-all">
                          <FaTrash className="w-3.5 h-3.5" />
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

      <div className="flex flex-col md:flex-row items-end justify-between gap-6">
        <div className="flex gap-3">
          <button className="px-5 py-2.5 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-all flex items-center gap-2">
            <FaRegFileExcel className="w-4 h-4" /> Export Excel
          </button>
          <button className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition-all flex items-center gap-2 shadow-sm">
            <FaPrint className="w-4 h-4 text-gray-500" /> พิมพ์เอกสาร
          </button>
        </div>

        <div className="w-full md:w-80">
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 space-y-4">
            <div className="flex justify-between text-sm text-gray-500">
              <span>ราคาทุนก่อนภาษี</span>
              <span className="font-medium text-gray-900 tabular-nums">{totalCostBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>ภาษี ({vatRate}%)</span>
              <span className="font-medium text-gray-900 tabular-nums">{vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-gray-800">ราคาสุทธิ (บาท)</span>
                <span className="text-xl font-bold text-accent-600 tabular-nums">{netTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairPartsTable;
