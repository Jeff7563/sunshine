import { TbTrash, TbPlus, TbSettings, TbFileImport } from 'react-icons/tb';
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
  };

  return (
    <div className="space-y-6">
      {/* Premium Emerald Table Header Style */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
        <div className="bg-[#0D7A74] px-6 py-4 flex items-center justify-between">
           <h3 className="text-white font-bold text-sm tracking-wide">รายการสินค้าและค่าแรง (Inventory & Labor Lines)</h3>
           <div className="flex items-center gap-2">
              <span className="text-[10px] text-teal-100 font-black uppercase tracking-widest">Premium Table View</span>
           </div>
        </div>

        <div className="overflow-x-auto overflow-y-visible">
          <table className="w-full text-left border-collapse border-b border-gray-100">
            <thead>
              <tr className="bg-[#0D7A74]/5 text-[11px] font-black text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4 w-12 text-center"></th>
                <th className="px-6 py-4">รหัสสินค้า / รายการ</th>
                <th className="px-6 py-4 text-center">คลังสินค้า</th>
                <th className="px-6 py-4 text-center w-24">จำนวนสั่ง</th>
                <th className="px-6 py-4 text-center w-24">จำนวนรับ</th>
                <th className="px-6 py-4 text-right w-32 font-bold text-[#0D7A74]">ราคาทุน/หน่วย</th>
                <th className="px-6 py-4 text-right w-32 font-bold text-[#0D7A74]">ส่วนลด บาท</th>
                <th className="px-6 py-4 text-right w-32 font-bold text-[#0D7A74]">NoUse</th>
                <th className="px-6 py-4 w-16 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {repairLines.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-16 text-center italic text-gray-400 text-sm">
                     -- ยังไม่มีรายการต้นทุนในส่วนนี้ --
                  </td>
                </tr>
              ) : (
                repairLines.map((line, idx) => {
                  const lineSubtotal = line.quantity * (line.unit_cost || 0);

                  return (
                    <tr key={idx} className="hover:bg-teal-50/30 transition-all group/row font-medium text-[13px] text-gray-700">
                      <td className="px-6 py-4 text-center text-gray-300">
                        <div className="flex items-center justify-center">
                          {idx === repairLines.length - 1 ? <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[8px] border-l-gray-800" /> : null}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <input 
                          type="text" 
                          value={line.item_name}
                          onChange={e => updateLine(idx, 'item_name', e.target.value)}
                          className="w-full bg-transparent border-none focus:ring-0 font-bold text-gray-800 focus:pl-1 transition-all placeholder-gray-200"
                          placeholder="เลือกรายการ..."
                        />
                      </td>
                      <td className="px-6 py-4 text-center text-gray-400">-</td>
                      <td className="px-6 py-4">
                        <input 
                          type="number" 
                          value={line.quantity}
                          onChange={e => updateLine(idx, 'quantity', Number(e.target.value))}
                          className="w-full bg-transparent border-none focus:ring-0 text-center font-bold"
                        />
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-gray-800">{line.quantity.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right font-bold text-blue-600 tabular-nums">
                        <input 
                          type="number" 
                          value={line.unit_cost}
                          onChange={e => updateLine(idx, 'unit_cost', Number(e.target.value))}
                          className="w-full bg-transparent border-none focus:ring-0 text-right font-bold text-blue-600 tabular-nums"
                        />
                      </td>
                      <td className="px-6 py-4 text-right text-gray-400">0.00</td>
                      <td className="px-6 py-4 text-right text-gray-400">0.00</td>
                      <td className="px-6 py-4 text-center">
                         <button onClick={() => removeLine(idx)} className="p-1 hover:text-rose-600 text-gray-200 transition-colors opacity-0 group-hover/row:opacity-100">
                            <TbTrash size={16} />
                         </button>
                      </td>
                    </tr>
                  );
                })
              )}
              {/* Empty rows to match style */}
              {[...Array(Math.max(0, 5 - repairLines.length))].map((_, i) => (
                <tr key={`empty-${i}`} className="h-12">
                   <td colSpan={9} className="px-6 border-b border-gray-50/50"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Premium Action Row */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-100">
           <div className="flex flex-wrap items-center gap-2">
              <button onClick={addLine} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-600 hover:border-gray-400 transition-all flex items-center gap-1.5 shadow-sm active:scale-95">
                <TbPlus size={14} className="text-gray-400" /> Next Item
              </button>
              <button onClick={() => repairLines.length > 0 && removeLine(repairLines.length - 1)} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-600 hover:border-rose-400 hover:text-rose-600 transition-all flex items-center gap-1.5 shadow-sm active:scale-95">
                <TbTrash size={14} className="text-gray-400" /> Delete Item
              </button>
              <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-600 hover:border-gray-400 transition-all flex items-center gap-1.5 shadow-sm active:scale-95">
                <TbSettings size={14} className="text-gray-400" /> Add By PO
              </button>
              <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-600 hover:border-gray-400 transition-all flex items-center gap-1.5 shadow-sm active:scale-95">
                <TbSettings size={14} className="text-gray-400" /> Set รหัสสินค้า
              </button>
           </div>
           <div>
              <button className="px-5 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] font-bold text-gray-600 hover:border-teal-500 hover:text-teal-600 transition-all shadow-sm active:scale-95">
                Search PO
              </button>
           </div>
        </div>
      </div>

      {/* Premium Summary Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mt-4">
          <div className="space-y-4">
             <div className="flex items-center gap-4">
                <span className="text-[12px] font-bold text-gray-600 w-32 text-right">ส่วนลดพิเศษ(บาท)</span>
                <input type="number" readOnly value="0" className="w-32 bg-white border border-gray-300 rounded px-3 py-1 text-right text-sm font-bold outline-none" />
             </div>
             <div className="flex items-center gap-4">
                <span className="text-[12px] font-bold text-gray-600 w-32 text-right">มูลค่าสินค้า</span>
                <input type="text" readOnly value={totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })} className="w-32 bg-gray-100 border border-gray-200 rounded px-3 py-1 text-right text-sm font-bold text-gray-700" />
             </div>
             <div className="flex items-center gap-4">
                <span className="text-[12px] font-bold text-gray-600 w-32 text-right">ภาษีมูลค่าเพิ่ม</span>
                <input type="text" readOnly value={totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })} className="w-32 bg-gray-100 border border-gray-200 rounded px-3 py-1 text-right text-sm font-bold text-gray-700" />
             </div>
          </div>

          <div className="flex flex-col items-end gap-3 font-bold">
             <div className="flex items-center gap-6">
                <span className="text-[12px] text-gray-700 uppercase tracking-tighter">ยอดรวมก่อนลด</span>
                <div className="w-48 bg-gray-200/50 border border-gray-300 px-4 py-2 rounded text-right tabular-nums text-sm">
                   {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </div>
             </div>
             <div className="flex items-center gap-6">
                <span className="text-[12px] text-gray-700 uppercase tracking-tighter">ส่วนลดรวม</span>
                <div className="w-48 bg-gray-200/50 border border-gray-300 px-4 py-2 rounded text-right tabular-nums text-sm text-gray-400">
                   0.00
                </div>
             </div>
             <div className="flex items-center gap-6">
                <span className="text-[12px] text-gray-700 uppercase tracking-tighter">ยอดคงเหลือ</span>
                <div className="w-48 bg-gray-200/50 border border-gray-300 px-4 py-2 rounded text-right tabular-nums text-sm font-black">
                   {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </div>
             </div>
             
             <div className="mt-4 flex items-center gap-8 group">
                <span className="text-sm font-black text-[#0D7A74] uppercase tracking-tighter">ราคารวมภาษี</span>
                <div className="w-64 bg-[#CCD1D6] border-2 border-gray-400/30 px-6 py-4 rounded-xl text-right transition-all group-hover:shadow-lg">
                   <span className="text-3xl font-black text-gray-800 tabular-nums tracking-tighter drop-shadow-sm">
                     {totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                   </span>
                </div>
             </div>
          </div>
      </div>
    </div>
  );
};

export default RepairPartsTable;
