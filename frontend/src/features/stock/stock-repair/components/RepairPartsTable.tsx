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
    setRepairLines([...repairLines, {
      item_name: '',
      quantity: 1,
      unit_cost: 0,
      item_vat: 0,
      total_inc_vat: 0
    }]);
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



  return (
    <div className="space-y-6   ">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-slate-200/20 overflow-hidden">
        {/* Header Ribbon - Theme Enhanced */}
        <div className="bg-gray-950 px-8 py-6 flex items-center justify-between border-b-2 border-orange-500">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
              <TbFileDescription size={24} />
            </div>
            <div>
              <h3 className="text-white font-semibold text-[16px] tracking-tight uppercase">รายการสินค้า</h3>
            </div>
          </div>
        </div>

        {/* Table Area */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="sticky top-0 z-20 bg-gray-50 border-b-2 border-orange-500">
              <tr className="text-base font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                <th className="px-8 py-5 w-20 text-center">เลือก</th>
                <th className="px-8 py-5">รายการสินค้า</th>
                <th className="px-8 py-5 text-center w-36">จำนวน</th>
                <th className="px-8 py-5 text-right w-48">ราคาต่อหน่วย</th>
                <th className="px-8 py-5 text-right w-52 bg-orange-100/50 text-orange-700">ราคาทุนรวม</th>
                <th className="px-8 py-5 text-right w-52 bg-emerald-50 text-emerald-700">ยอดสุทธิ (+VAT)</th>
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
                    <tr key={idx} className={`group border-b border-gray-50 last:border-0 ${isSelected ? 'bg-orange-50/50' : 'hover:bg-orange-50/20'}`}>
                      <td className="px-8 py-4 text-center">
                        <button type="button" onClick={() => toggleSelect(idx)} className={`${isSelected ? 'text-orange-500' : 'text-gray-200 hover:text-gray-400'}`}>
                          {isSelected ? <TbCircleCheckFilled size={24} /> : <TbCircle size={24} />}
                        </button>
                      </td>
                      <td className="px-8 py-4">
                        <input type="text" value={line.item_name} onChange={e => updateLine(idx, 'item_name', e.target.value)}
                          className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-base font-bold text-gray-800 placeholder:text-gray-200 shadow-sm transition-all"
                          placeholder="ชื่ออะไหล่ หรือ รายการงานซ่อม..." />
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex items-center justify-center bg-white rounded-xl border border-gray-100 shadow-sm focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all overflow-hidden">
                          <input type="text" value={line.quantity} onChange={e => updateLine(idx, 'quantity', Number(e.target.value.replace(/[^0-9.]/g, '')))}
                            className="w-full bg-transparent border-none focus:ring-0 px-2 py-3 text-center font-bold text-base text-gray-700" />
                        </div>
                      </td>
                      <td className="px-8 py-4 text-right">
                        <input type="text" value={line.unit_cost} onChange={e => updateLine(idx, 'unit_cost', Number(e.target.value.replace(/[^0-9.]/g, '')))}
                          className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-right text-indigo-600 font-bold text-base tabular-nums shadow-sm transition-all" />
                      </td>
                      <td className={`px-8 py-4 text-right tabular-nums text-sm font-semibold bg-orange-50/20 ${isSelected ? 'text-orange-700' : 'text-orange-600'}`}>
                        {lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>
                      <td className={`px-8 py-4 text-right tabular-nums text-sm font-bold bg-emerald-50/30 ${isSelected ? 'text-emerald-700' : 'text-emerald-600'}`}>
                        {(lineTotal * (1 + vatRate / 100)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-8 py-4 text-center">
                        <button onClick={() => removeLine(idx)} className="p-2 hover:bg-red-50 hover:text-red-600 text-gray-200 rounded-xl group-hover:opacity-100"><TbTrash size={18} /></button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Area with Totals */}
        <div className="bg-gray-50/80 px-10 py-8 flex flex-col md:flex-row md:items-center justify-between border-t border-gray-100 gap-8">
          <div className="flex items-center gap-4">
            <button onClick={addLine} className="px-8 py-4 bg-gray-950 text-orange-500 border border-gray-800 rounded-2xl text-sm font-semibold hover:bg-orange-500 hover:text-white flex items-center gap-3 shadow-xl shadow-gray-900/10">
              <TbPlus size={20} /> เพิ่มรายการงานซ่อม
            </button>
            {selectedIndices.length > 0 && (
              <button onClick={() => { setRepairLines(repairLines.filter((_, i) => !selectedIndices.includes(i))); setSelectedIndices([]); }}
                className="px-8 py-4 bg-red-500 text-white rounded-2xl text-sm font-bold flex items-center gap-3 shadow-xl shadow-red-200/50">
                <TbTrash size={20} /> ลบ ({selectedIndices.length})
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-10">
            <div className="flex flex-col items-end gap-1.5">
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest leading-none">ยอดรวมก่อนภาษี</span>
              <div className="px-6 py-3 bg-white rounded-xl border border-gray-200 text-right tabular-nums text-sm font-semibold text-gray-400 shadow-inner min-w-[160px]">
                {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <span className="text-sm font-semibold text-orange-500 uppercase tracking-widest leading-none">VAT (7%)</span>
              <div className="px-6 py-3 bg-orange-50/50 rounded-xl border border-orange-100 text-right tabular-nums text-sm font-semibold text-orange-600 shadow-inner min-w-[160px]">
                {totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="text-sm font-semibold text-gray-950 uppercase tracking-widest leading-none">ยอดรวมทั้งสิ้น</span>
              <div className="px-8 py-4 bg-white rounded-2xl border-4 border-orange-500 text-right tabular-nums text-2xl font-semibold text-gray-950 shadow-xl min-w-[220px]">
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
