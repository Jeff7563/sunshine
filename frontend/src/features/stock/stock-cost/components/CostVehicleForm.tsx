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
           <TbFileDescription className="w-16 h-16 text-gray-400" />
        </div>
        <h3 className="font-semibold text-gray-800 text-xl tracking-tight">ยังไม่มีรายการรถสำหรับเอกสารนี้</h3>
        <p className="text-sm font-medium text-gray-500 mt-2 max-w-sm mx-auto leading-relaxed italic">กรุณาอ้างอิงเลขใบรับสินค้าเพื่อเริ่มรายการ...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500 p-2">
      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-xl shadow-gray-200/40 transition-all">
        {/* Header Ribbon - V3 Professional Style */}
        <div className="bg-gray-800 px-8 py-5 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="p-2.5 bg-white/10 rounded-xl border border-white/10 shadow-inner">
                <TbFileDescription className="text-gray-400" size={20} />
              </div>
              <h3 className="text-white font-semibold text-[13px] tracking-[0.15em] uppercase">รายการรถและต้นทุนรายคัน (Vehicle Costing)</h3>
           </div>
           <div className="flex items-center gap-4">
              <div className="px-4 py-1.5 bg-white/10 rounded-xl border border-white/10 flex items-center gap-3">
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-widest leading-none">VAT Rate</span>
                <span className="text-sm font-semibold text-white tracking-tight">{vatRate}%</span>
              </div>
              <div className="px-4 py-1.5 bg-white/10 rounded-xl border border-white/10 flex items-center gap-3">
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-widest leading-none">Total Units</span>
                <span className="text-sm font-semibold text-white tracking-tight">{vehicleList.length}</span>
              </div>
           </div>
        </div>

        {/* Improved Cost Table Area */}
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-[10px] font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 w-16 text-center">No.</th>
                <th className="px-4 py-5 w-32 uppercase tracking-widest">ยี่ห้อ</th>
                <th className="px-4 py-5 w-36 uppercase tracking-widest">รุ่นสินค้า</th>
                <th className="px-4 py-5 text-center w-28 uppercase tracking-widest">สีรถ</th>
                <th className="px-4 py-5 text-center w-24 uppercase tracking-widest">ขนาด</th>
                <th className="px-4 py-5 w-52 uppercase tracking-widest text-center">หมายเลขตัวถัง (CHASSIS)</th>
                <th className="px-4 py-5 w-44 text-right font-semibold text-accent-700 bg-accent-50/10">ต้นทุนก่อนภาษี</th>
                <th className="px-4 py-5 w-32 text-right uppercase tracking-widest">VAT Amount</th>
                <th className="px-8 py-5 w-44 text-right uppercase tracking-widest pr-10">ต้นทุนรวมสุทธิ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 uppercase">
              {vehicleList.map((v, idx) => {
                const vatPerUnit = Math.round(((v.cost_price * vatRate) / 100) * 100) / 100;
                const costWithVat = v.cost_price + vatPerUnit;
                return (
                   <tr key={idx} className="group hover:bg-gray-50/50 transition-all cursor-default">
                    <td className="px-8 py-4 text-center text-[10px] font-semibold text-gray-300">{(idx + 1).toString().padStart(2, '0')}</td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-700">{v.brand}</td>
                    <td className="px-4 py-4 text-sm font-medium text-gray-500">{v.model_desc}</td>
                    <td className="px-4 py-4 text-center">
                      <span className="text-[10px] font-semibold text-gray-400 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100 tracking-widest uppercase">{v.color}</span>
                    </td>
                    <td className="px-4 py-4 text-center text-accent-600 font-semibold text-[11px]">{v.cc} CC</td>
                    <td className="px-4 py-4 text-center font-mono font-medium text-gray-400 italic text-[11px] tracking-tight group-hover:text-gray-600 transition-colors">{v.chassis_no}</td>
                    <td className="px-4 py-4 text-right bg-accent-50/5 group-hover:bg-accent-50 transition-colors">
                      <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5 focus-within:ring-4 focus-within:ring-accent-500/10 focus-within:border-accent-400 transition-all shadow-sm">
                        <span className="text-[10px] font-semibold text-gray-300 uppercase leading-none">THB</span>
                        <input type="number" value={v.cost_price || ''} onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value))}
                          className="w-24 bg-transparent outline-none text-right font-semibold text-accent-600 tabular-nums text-sm" placeholder="0.00" />
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-gray-400 tabular-nums text-xs">{vatPerUnit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-8 py-4 text-right pr-10">
                      <span className="text-[15px] font-semibold text-gray-800 tabular-nums tracking-tight bg-gray-50/40 px-3 py-1 rounded-lg">
                        {costWithVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Improved Subtotals Summary - V3 Premium Layout */}
        <div className="bg-gray-100/30 px-8 py-8 flex flex-col xl:flex-row items-center justify-between border-t border-gray-100 gap-8">
           <div className="flex items-center gap-5">
              <div className="p-3 bg-white border border-gray-200 rounded-2xl text-emerald-500 shadow-sm animate-pulse"><TbInfoCircle size={22} /></div>
              <div className="flex flex-col select-none">
                 <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] leading-none mb-1.5">Tax compliance check</span>
                 <p className="text-[11px] font-medium text-gray-500 italic tracking-tight leading-relaxed max-w-xs">ยอดภาษีคำนวณตามอัตรากรมสรรพากร (7%) เพื่อความถูกต้องของราคาทุนรายคัน</p>
              </div>
           </div>

           <div className="flex flex-wrap items-center justify-end gap-10">
              <div className="flex flex-col items-end gap-1.5">
                 <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mr-1 leading-none">Net Item Cost</span>
                 <div className="min-w-[160px] bg-white border border-gray-200 px-5 py-2.5 rounded-2xl text-right tabular-nums text-[13px] font-semibold text-gray-600 shadow-inner">
                   {amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                 <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-widest mr-1 leading-none">VAT Accumulation</span>
                 <div className="min-w-[160px] bg-indigo-50/50 border border-indigo-100 px-5 py-2.5 rounded-2xl text-right tabular-nums text-[13px] font-semibold text-indigo-600 shadow-inner">
                   {vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                 <span className="text-[10px] font-semibold text-accent-700 uppercase tracking-widest mr-1 leading-none">Total Landed Cost</span>
                 <div className="min-w-[200px] bg-white border-2 border-accent-500 px-6 py-2.5 rounded-2xl text-right tabular-nums text-xl font-semibold text-gray-900 shadow-xl shadow-accent-500/10 transition-all hover:scale-105 cursor-default ring-8 ring-accent-500/5">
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
