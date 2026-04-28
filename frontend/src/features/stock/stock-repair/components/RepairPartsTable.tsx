import { TbTrash, TbPlus, TbFileDescription, TbCircleCheckFilled, TbCircle } from 'react-icons/tb';
import { useState } from 'react';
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
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const totalBeforeVat = repairLines.reduce((s, l) => s + (l.quantity * (l.unit_cost || 0)), 0);
  const totalVat = Math.round(totalBeforeVat * (vatRate / 100) * 100) / 100;
  const totalAmount = totalBeforeVat + totalVat;

  const addLine = () => {
    setRepairLines([...repairLines, { item_name: '', quantity: 1, unit_cost: 0 }]);
  };

  const updateLine = (idx: number, key: keyof RepairLineFormData, val: string | number) => {
    setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, [key]: val } : l));
  };

  const removeLine = (idx: number) => {
    setRepairLines(repairLines.filter((_, i) => i !== idx));
    setSelectedIndices(prev => prev.filter(i => i !== idx).map(i => i > idx ? i - 1 : i));
  };

  const toggleSelect = (idx: number) => {
    setSelectedIndices(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  const headerBg = "bg-gradient-to-r from-[#0f172a] via-[#0f172a] to-[#1e1b4b]";

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-slate-200/20 overflow-hidden">
        {/* Header Ribbon - Theme Enhanced */}
        <div className={`${headerBg} px-8 py-5 flex items-center justify-between border-b border-white/5`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/5 rounded-lg border border-white/10">
              <TbFileDescription className="text-indigo-400" size={20} />
            </div>
            <h3 className="text-white font-bold text-[14px] tracking-[0.1em] uppercase">รายการสินค้าและค่าแรง <span className="text-slate-500 font-medium ml-2 opacity-50">(Parts & Labor)</span></h3>
          </div>
          <div className="px-4 py-1.5 bg-indigo-500/10 rounded-full border border-indigo-400/20 backdrop-blur-md">
            <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-[0.2em] whitespace-nowrap">Edit Mode</span>
          </div>
        </div>

        {/* Table Area */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-[10px] font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 w-20 text-center">Sel</th>
                <th className="px-8 py-5">รายละเอียดอะไหล่ / งานซ่อม</th>
                <th className="px-8 py-5 text-center w-36">จำนวน</th>
                <th className="px-8 py-5 text-right w-48 font-semibold text-gray-400">ราคาต่อหน่วย</th>
                <th className="px-8 py-5 text-right w-52 font-semibold text-accent-600">ราคาทุนรวม</th>
                <th className="px-8 py-5 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {repairLines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-5 bg-gray-50 rounded-full border border-gray-100 shadow-inner">
                        <TbPlus className="w-8 h-8 text-gray-200" />
                      </div>
                      <span className="text-gray-300 text-sm font-semibold italic tracking-tight">-- ยังไม่มีรายการในใบซ่อมนี้ --</span>
                    </div>
                  </td>
                </tr>
              ) : (
                repairLines.map((line, idx) => {
                  const isSelected = selectedIndices.includes(idx);
                  const lineTotal = line.quantity * (line.unit_cost || 0);
                  return (
                    <tr key={idx} className={`transition-all group/row ${isSelected ? 'bg-accent-50/30' : 'hover:bg-slate-50/50'}`}>
                      <td className="px-8 py-4 text-center">
                        <button type="button" onClick={() => toggleSelect(idx)} className={`transition-all transform active:scale-90 ${isSelected ? 'text-accent-500' : 'text-gray-200 hover:text-gray-400'}`}>
                          {isSelected ? <TbCircleCheckFilled size={24} /> : <TbCircle size={24} />}
                        </button>
                      </td>
                      <td className="px-8 py-4">
                        <input type="text" value={line.item_name} onChange={e => updateLine(idx, 'item_name', e.target.value)}
                          className="w-full bg-transparent border-none focus:ring-0 text-sm font-semibold text-gray-800 placeholder:text-gray-200"
                          placeholder="ชื่ออะไหล่ หรือ รายการงานซ่อม..." />
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex items-center justify-center bg-white rounded-xl px-2 py-1.5 border border-gray-100 shadow-sm focus-within:border-accent-400 transition-all">
                          <input type="number" value={line.quantity} onChange={e => updateLine(idx, 'quantity', Number(e.target.value))}
                            className="w-full bg-transparent border-none focus:ring-0 text-center font-semibold text-sm text-gray-700" />
                        </div>
                      </td>
                      <td className="px-8 py-4 text-right">
                        <input type="number" value={line.unit_cost} onChange={e => updateLine(idx, 'unit_cost', Number(e.target.value))}
                          className="w-full bg-transparent border-none focus:ring-0 text-right text-indigo-600 font-semibold text-sm tabular-nums" />
                      </td>
                      <td className={`px-8 py-4 text-right tabular-nums text-sm font-semibold transition-colors ${isSelected ? 'text-accent-700' : 'text-gray-900'}`}>
                        {lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-8 py-4 text-center">
                        <button onClick={() => removeLine(idx)} className="p-2 hover:bg-rose-50 hover:text-rose-600 text-gray-200 rounded-xl transition-all opacity-0 group-hover/row:opacity-100"><TbTrash size={18} /></button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Area with Totals */}
        <div className="bg-gray-50/80 px-8 py-6 flex flex-col md:flex-row md:items-center justify-between border-t border-gray-100 gap-6">
          <div className="flex items-center gap-4">
            <button onClick={addLine} className="px-6 py-3 bg-white border border-gray-200 rounded-2xl text-[13px] font-semibold text-gray-700 hover:border-accent-500 hover:text-accent-500 hover:shadow-lg hover:shadow-accent-500/10 transition-all flex items-center gap-3 active:scale-95 shadow-sm">
              <TbPlus className="w-5 h-5 text-accent-500" /> เพิ่มรายการ (Add Job)
            </button>
            {selectedIndices.length > 0 && (
              <button onClick={() => { setRepairLines(repairLines.filter((_, i) => !selectedIndices.includes(i))); setSelectedIndices([]); }}
                className="px-6 py-3 bg-rose-50 border border-rose-100 rounded-2xl text-[13px] font-semibold text-rose-600 hover:bg-rose-500 hover:text-white transition-all flex items-center gap-3 active:scale-95 shadow-sm">
                <TbTrash size={18} /> ลบ ({selectedIndices.length})
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-6">
            <div className="flex flex-col items-end gap-1">
               <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Net Amount</span>
               <div className="px-4 py-2 bg-white rounded-xl border border-gray-200 text-right tabular-nums text-sm font-semibold text-gray-500 shadow-inner min-w-[140px]">
                 {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
               </div>
            </div>
            <div className="flex flex-col items-end gap-1">
               <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-widest leading-none">VAT (7%)</span>
               <div className="px-4 py-2 bg-indigo-50/50 rounded-xl border border-indigo-100 text-right tabular-nums text-sm font-semibold text-indigo-600 shadow-inner min-w-[140px]">
                 {totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
               </div>
            </div>
            <div className="flex flex-col items-end gap-1">
               <span className="text-[10px] font-semibold text-accent-700 uppercase tracking-widest leading-none">Grand Total</span>
               <div className="px-5 py-2 bg-white rounded-xl border-2 border-accent-500 text-right tabular-nums text-[16px] font-semibold text-gray-900 shadow-md min-w-[160px] ring-4 ring-accent-500/5">
                 {totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairPartsTable;
