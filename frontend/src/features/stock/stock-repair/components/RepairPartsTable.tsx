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

  // 🏛️ Refined Premium Table Styling
  const headerBg = "bg-[#0D7A74]";
  const footerTotalBg = "bg-[#CCD1D6]";

  // 🎯 "Clearly Sharp" Typography based on user feedback
  const labelCls = "text-[12px] font-bold text-gray-500 uppercase tracking-tight"; // Sharp but not too heavy
  const valueText = "font-black text-gray-900 tracking-tight"; // Very dark and bold for values
  const inputBaseCls = `w-full bg-transparent border-none focus:ring-0 text-[14px] ${valueText} outline-none transition-all`;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* 📦 Premium Table Container */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-xl shadow-gray-200/20 overflow-hidden">
        {/* Header Ribbon */}
        <div className={`${headerBg} px-8 py-4.5 flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <TbFileDescription className="text-teal-100/40" size={20} />
            <h3 className="text-white font-black text-[13px] tracking-[0.1em] uppercase">รายการสินค้าและค่าแรง</h3>
          </div>
          <div className="px-3 py-1 bg-white/10 rounded-lg backdrop-blur-sm">
            <span className="text-[9px] text-teal-50 font-black uppercase tracking-widest whitespace-nowrap">View</span>
          </div>
        </div>

        {/* Table Body Area */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/80 text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                <th className="px-8 py-5 w-20 text-center">Selection</th>
                <th className="px-8 py-5">รายการอะไหล่ / ค่าแรง</th>
                <th className="px-8 py-5 text-center w-36">จำนวน</th>
                <th className="px-8 py-5 text-right w-44">ราคา / หน่วย</th>
                <th className="px-8 py-5 text-right w-52 font-black text-[#0D7A74]">ราคาทุนรวม</th>
                <th className="px-8 py-5 w-16 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {repairLines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-5">
                      <div className="p-5 bg-gray-50 rounded-full border border-gray-100 shadow-inner">
                        <TbPlus className="w-8 h-8 text-gray-200" />
                      </div>
                      <span className="text-gray-400 text-sm font-bold tracking-tight">-- ยังไม่มีรายการต้นทุนในส่วนนี้ --</span>
                    </div>
                  </td>
                </tr>
              ) : (
                repairLines.map((line, idx) => {
                  const isSelected = selectedIndices.includes(idx);
                  const lineTotal = line.quantity * (line.unit_cost || 0);
                  return (
                    <tr key={idx} className={`transition-all group/row ${isSelected ? 'bg-emerald-50/40' : 'hover:bg-slate-50/50'}`}>
                      <td className="px-8 py-5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSelect(idx)}
                          className={`transition-all transform active:scale-90 ${isSelected ? 'text-emerald-500' : 'text-gray-200 hover:text-gray-400'}`}
                        >
                          {isSelected ? <TbCircleCheckFilled size={24} /> : <TbCircle size={24} />}
                        </button>
                      </td>
                      <td className="px-8 py-5">
                        <input
                          type="text"
                          value={line.item_name}
                          onChange={e => updateLine(idx, 'item_name', e.target.value)}
                          className={`${inputBaseCls} placeholder:text-gray-200 placeholder:font-bold`}
                          placeholder="เลือกรายการสินค้าหรือค่าแรง..."
                        />
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center justify-center bg-white rounded-xl px-3 py-1.5 border border-gray-100 shadow-sm focus-within:border-emerald-400 transition-all">
                          <input
                            type="number"
                            value={line.quantity}
                            onChange={e => updateLine(idx, 'quantity', Number(e.target.value))}
                            className="w-full bg-transparent border-none focus:ring-0 text-center font-black text-sm text-gray-900"
                          />
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <input
                          type="number"
                          value={line.unit_cost}
                          onChange={e => updateLine(idx, 'unit_cost', Number(e.target.value))}
                          className={`${inputBaseCls} text-right text-blue-600 tabular-nums`}
                        />
                      </td>
                      <td className={`px-8 py-5 text-right tabular-nums text-sm font-black transition-colors ${isSelected ? 'text-emerald-700' : 'text-gray-900'}`}>
                        {lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-8 py-5 text-center">
                        <button onClick={() => removeLine(idx)} className="p-2 hover:bg-rose-50 hover:text-rose-600 text-gray-200 rounded-xl transition-all opacity-0 group-hover/row:opacity-100">
                          <TbTrash size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 🛠️ Improved Action Bar */}
        <div className="bg-gray-50/80 px-8 py-5 flex items-center justify-between border-t border-gray-100">
          <div className="flex items-center gap-4">
            <button onClick={addLine} className="px-6 py-3 bg-white border border-gray-200 rounded-2xl text-[13px] font-black text-gray-700 hover:border-[#0D7A74] hover:text-[#0D7A74] hover:shadow-lg hover:shadow-teal-500/10 transition-all flex items-center gap-3 active:scale-95">
              <div className="w-6 h-6 bg-[#0D7A74] rounded-lg flex items-center justify-center text-white font-black text-xs shadow-sm">+</div>
              เพิ่มรายการ (Add Item)
            </button>
            {selectedIndices.length > 0 && (
              <button
                onClick={() => {
                  const newLines = repairLines.filter((_, i) => !selectedIndices.includes(i));
                  setRepairLines(newLines);
                  setSelectedIndices([]);
                }}
                className="px-6 py-3 bg-rose-50 border border-rose-100 rounded-2xl text-[13px] font-black text-rose-600 hover:bg-rose-500 hover:text-white hover:shadow-lg hover:shadow-rose-500/20 transition-all flex items-center gap-3 active:scale-95 animate-in slide-in-from-left-4"
              >
                <TbTrash size={18} /> ลบที่เลือก ({selectedIndices.length})
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end gap-0.5">
               <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mr-1">ต้นทุนก่อนภาษี</span>
               <div className="w-40 bg-white border border-gray-200 px-4 py-1.5 rounded-xl text-right tabular-nums text-[13px] font-black text-gray-500 shadow-inner">
                 {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
               </div>
            </div>
            <div className="flex flex-col items-end gap-0.5">
               <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mr-1">ภาษีมูลค่าเพิ่ม</span>
               <div className="w-40 bg-indigo-50 border border-indigo-100 px-4 py-1.5 rounded-xl text-right tabular-nums text-[13px] font-black text-indigo-600 shadow-inner">
                 {totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
               </div>
            </div>
            <div className="flex flex-col items-end gap-0.5">
               <span className="text-[9px] font-black text-[#0D7A74] uppercase tracking-widest mr-1">ยอดเงินรวมสุทธิ</span>
               <div className="w-48 bg-white border-2 border-teal-500 px-4 py-1.5 rounded-xl text-right tabular-nums text-[15px] font-black text-gray-900 shadow-sm">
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
