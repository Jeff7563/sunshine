import { TbFileDescription, TbCurrencyBaht, TbReceiptTax, TbChevronRight, TbInfoCircle } from 'react-icons/tb';

interface CostVehicleFormProps {
  vehicleList: any[];
  vatRate: number;
  handleVehicleCostChange: (id: number, costPrice: number) => void;
  amountBeforeTaxValue: number;
  vatAmountValue: number;
  totalAmountIncTaxValue: number;
}

const CostVehicleForm = ({
  vehicleList,
  vatRate,
  handleVehicleCostChange,
  amountBeforeTaxValue,
  vatAmountValue,
  totalAmountIncTaxValue,
}: CostVehicleFormProps) => {
  if (vehicleList.length === 0) {
    return (
      <div className="text-center py-32 bg-white/40 border-2 border-dashed border-gray-200 rounded-[2.5rem] backdrop-blur-sm mx-10 mt-10 animate-in fade-in zoom-in duration-500">
        <div className="p-6 bg-gray-100/50 rounded-full w-fit mx-auto mb-6 border border-gray-100 ">
           <TbFileDescription className="w-16 h-16 text-gray-500" />
        </div>
        <h3 className="font-bold text-gray-800 text-xl tracking-tight">ยังไม่มีรายการรถสำหรับเอกสารนี้</h3>
        <p className="text-sm font-bold text-gray-500 mt-2 max-w-sm mx-auto leading-relaxed">กรุณาอ้างอิง "เลขใบรับสินค้า" ในแท็บ <span className="text-indigo-600 font-bold">ข้อมูลต้นทุน</span> เพื่อเริ่มบันทึกราคาทุน</p>
      </div>
    );
  }

  const thClass = "px-4 py-4 font-bold text-[13px] text-gray-500 border-b border-gray-200 bg-gray-50/80 tracking-tight cursor-default";
  
  return (
    <div className="bg-transparent flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500 p-2">
      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden transition-all shadow-sm">
        {/* Header Ribbon (Standardized Teal Ribbon) */}
        <div className="bg-[#0D7A74] px-8 py-5 flex items-center justify-between group-hover/container:bg-[#0b6660] transition-colors">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md  border border-white/10">
                <TbFileDescription className="text-white" size={20} />
              </div>
              <h3 className="text-white font-black text-[13px] tracking-[0.1em] uppercase">รายการรถและราคาทุนรายคัน</h3>
           </div>
           <div className="flex items-center gap-4">
             <div className="px-4 py-1.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/10 flex items-center gap-2">
               <span className="text-[10px] text-teal-100 font-bold uppercase tracking-widest leading-none">VAT Rate</span>
               <span className="text-sm font-black text-white">{vatRate}%</span>
             </div>
             <div className="px-4 py-1.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/10 flex items-center gap-2">
               <span className="text-[10px] text-teal-100 font-bold uppercase tracking-widest leading-none">Total Units</span>
               <span className="text-sm font-black text-white">{vehicleList.length}</span>
             </div>
           </div>
        </div>

        {/* Table Body Area */}
        <div className="overflow-x-auto min-h-[200px]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50/80 text-[10px] font-black text-gray-600 border-b border-gray-100 divide-x divide-gray-100">
                <th className="px-4 py-4 w-12 text-center">No.</th>
                <th className="px-4 py-4 w-28 uppercase tracking-widest">ยี่ห้อ</th>
                <th className="px-4 py-4 w-32 uppercase tracking-widest">รุ่น</th>
                <th className="px-4 py-3 w-28 uppercase tracking-widest">แบบ</th>
                <th className="px-4 py-3 w-28 uppercase tracking-widest text-center">สี</th>
                <th className="px-4 py-3 w-20 uppercase tracking-widest text-center">ขนาด</th>
                <th className="px-4 py-4 w-44 uppercase tracking-widest text-center">เลขตัวถัง</th>
                <th className="px-4 py-4 w-40 uppercase tracking-widest text-center text-gray-500">เลขเครื่อง</th>
                <th className="px-4 py-4 w-40 text-right font-black text-[#0D7A74] uppercase tracking-widest">ราคาก่อนภาษี</th>
                <th className="px-4 py-4 w-32 text-right uppercase tracking-widest">ภาษี ({vatRate}%)</th>
                <th className="px-4 py-4 w-40 text-right text-indigo-600 uppercase tracking-widest pr-8">ราคาทุนรวม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {vehicleList.map((v, idx) => {
                const vatPerUnit = Math.round(((v.cost_price * vatRate) / 100) * 100) / 100;
                const costWithVat = v.cost_price + vatPerUnit;
                return (
                   <tr key={idx} className="group hover:bg-slate-50/50 transition-all duration-300 divide-x divide-gray-50/50">
                    <td className="px-4 py-3.5 text-center text-[12px] font-black text-gray-500">
                      {(idx + 1).toString().padStart(2, '0')}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] font-black text-gray-900 tracking-tight">{v.brand}</td>
                    <td className="px-4 py-3.5 text-[12px] font-bold text-gray-600 tracking-tight">{v.model}</td>
                    <td className="px-4 py-3.5 text-[11px] font-bold text-gray-600">{v.type_code || '-'}</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="font-black text-[11px] text-gray-600 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100 uppercase tracking-tight">{v.color}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center text-accent-600 font-black text-[12px]">
                      {v.cc} CC
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono font-black text-indigo-700 text-[12px] tracking-tight">{v.chassis_no}</td>
                    <td className="px-4 py-3.5 text-center font-mono font-bold text-gray-600 text-[11px]">{v.engine_no}</td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2 border border-blue-100 rounded-xl px-3 py-1.5 bg-blue-50/30 focus-within:bg-white focus-within:border-blue-400 transition-all">
                        <span className="text-[10px] font-black text-blue-600">฿</span>
                        <input
                          type="number"
                          value={v.cost_price || ''}
                          onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value))}
                          className="w-24 bg-transparent outline-none text-right font-black text-blue-700 placeholder:text-blue-200 tabular-nums text-sm"
                          placeholder="0.00"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-black text-gray-700 tabular-nums text-sm">
                      {vatPerUnit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 text-right pr-8">
                      <span className="text-[15px] font-black text-gray-900 tabular-nums tracking-tighter">
                        {costWithVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 🛠️ Integrated Action Bar - Premium Layout */}
        <div className="bg-gray-50/80 px-8 py-5 flex items-center justify-between border-t border-gray-100">
           <div className="flex items-center gap-4">
              <div className="p-2.5 bg-white border border-gray-200 rounded-xl text-emerald-500 shadow-sm">
                <TbInfoCircle size={20} />
              </div>
              <div className="flex flex-col select-none">
                 <span className="text-[9px] font-black text-gray-600 uppercase tracking-[0.2em] leading-none mb-1">Standard Check</span>
                 <p className="text-[11px] font-bold text-gray-500 italic tracking-tight">* ภาษีคำนวณตามมาตรฐานสรรพากร (±0.03)</p>
              </div>
           </div>

           <div className="flex items-center gap-4">
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest mr-1">ต้นทุนก่อนภาษี</span>
                 <div className="w-36 bg-gray-50 border border-gray-100 px-4 py-1.5 rounded-xl text-right tabular-nums text-[13px] font-black text-gray-600 ">
                   {amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mr-1">ภาษีมูลค่าเพิ่ม</span>
                 <div className="w-36 bg-indigo-50 border border-indigo-100 px-4 py-1.5 rounded-xl text-right tabular-nums text-[13px] font-black text-indigo-600 ">
                   {vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[9px] font-black text-[#0D7A74] uppercase tracking-widest mr-1">ราคาทุนรวมสุทธิ</span>
                 <div className="w-48 bg-white border-2 border-teal-500 px-4 py-1.5 rounded-xl text-right tabular-nums text-[16px] font-black text-gray-900 shadow-sm transition-all hover:scale-105 active:scale-100 cursor-default">
                   {totalAmountIncTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CostVehicleForm;
