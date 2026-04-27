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
        <div className="p-6 bg-gray-100/50 rounded-full w-fit mx-auto mb-6 border border-gray-100 shadow-inner">
           <TbFileDescription className="w-16 h-16 text-gray-300" />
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
              <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md shadow-inner border border-white/10">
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
              <tr className="bg-gray-50/80 text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                <th className="px-8 py-5 w-20 text-center">No.</th>
                <th className="px-8 py-5">ข้อมูลรถ / รุ่น</th>
                <th className="px-8 py-5 text-center">สี / CC</th>
                <th className="px-8 py-5 text-center">หมายเลขตัวถัง / เครื่อง</th>
                <th className="px-8 py-5 text-right w-52 font-black text-[#0D7A74]">ต้นทุน (ก่อน VAT)</th>
                <th className="px-8 py-5 text-right w-44">VAT ({vatRate}%)</th>
                <th className="px-8 py-5 text-right w-52 text-indigo-600">ราคาทุนสุทธิ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {vehicleList.map((v, idx) => {
                const vatPerUnit = Math.round(((v.cost_price * vatRate) / 100) * 100) / 100;
                const costWithVat = v.cost_price + vatPerUnit;
                return (
                   <tr key={idx} className="group hover:bg-slate-50/50 transition-all duration-300">
                    <td className="px-8 py-5 text-center text-[13px] font-black text-gray-300">
                      {(idx + 1).toString().padStart(2, '0')}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-[14px] font-black text-gray-900 tracking-tight">{v.brand}</span>
                        <span className="text-[12px] font-bold text-gray-400 leading-tight mt-1">{v.model}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <div className="flex flex-col text-[10px] items-center gap-1.5">
                        <span className="font-black text-gray-500 bg-gray-50 px-3 py-1 rounded-lg border border-gray-100 uppercase tracking-tight">{v.color}</span>
                        <span className="text-accent-600 font-black tracking-widest uppercase">{v.cc} CC</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center">
                       <div className="flex flex-col gap-1 items-center">
                         <span className="font-mono font-black text-indigo-600 text-[13px] tracking-tight">{v.chassis_no}</span>
                         <span className="font-mono text-[10px] text-gray-400 font-bold">{v.engine_no}</span>
                       </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="inline-flex items-center gap-2 border border-blue-50 rounded-xl px-4 py-2 bg-blue-50/50 focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all shadow-inner">
                        <span className="text-[10px] font-black text-blue-300">฿</span>
                        <input
                          type="number"
                          value={v.cost_price || ''}
                          onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value))}
                          className="w-32 bg-transparent outline-none text-right font-black text-blue-700 placeholder:text-blue-200 tabular-nums"
                          placeholder="0.00"
                        />
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right font-black text-gray-400 tabular-nums text-sm">
                      {vatPerUnit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-8 py-5 text-right pr-12">
                      <span className="text-[16px] font-black text-gray-900 tabular-nums tracking-tighter">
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
                 <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none mb-1">Standard Check</span>
                 <p className="text-[11px] font-bold text-gray-300 italic tracking-tight">* ภาษีคำนวณตามมาตรฐานสรรพากร (±0.03)</p>
              </div>
           </div>

           <div className="flex items-center gap-4">
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mr-1">ต้นทุนก่อนภาษี</span>
                 <div className="w-36 bg-gray-50 border border-gray-100 px-4 py-1.5 rounded-xl text-right tabular-nums text-[13px] font-black text-gray-400 shadow-inner">
                   {amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mr-1">ภาษีมูลค่าเพิ่ม</span>
                 <div className="w-36 bg-indigo-50 border border-indigo-100 px-4 py-1.5 rounded-xl text-right tabular-nums text-[13px] font-black text-indigo-400 shadow-inner">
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
