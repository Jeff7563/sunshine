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
        <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto leading-relaxed">กรุณาอ้างอิง "เลขใบรับรถยนต์" ในแท็บ <span className="text-accent-600 font-bold">ข้อมูลต้นทุน</span> เพื่อเริ่มบันทึกราคาทุน</p>
      </div>
    );
  }

  const thClass = "px-4 py-4 font-bold text-[12px] text-gray-600 border-b border-gray-200 bg-gray-50/80 uppercase tracking-tighter cursor-default";
  
  return (
    <div className="bg-gray-50/10 p-8 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {/* Header Section */}
      <div className="flex items-center justify-between mb-0 border-b border-gray-200/60 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-accent-600 text-white rounded-xl shadow-lg shadow-accent-100">
            <TbChevronRight size={20} />
          </div>
          <h4 className="text-base font-black text-gray-800 uppercase tracking-tight">รายการรถและราคาต้นทุน</h4>
        </div>
        <div className="flex items-center gap-2 px-4 py-1.5 bg-white border border-gray-100 rounded-full shadow-sm">
           <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">VAT Rate</span>
           <span className="text-xs font-black text-emerald-600">{vatRate}%</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden transition-all">
        <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="p-1 px-2.5 bg-accent-500 text-white rounded-lg text-[10px] font-black shadow-sm">{vehicleList.length}</span>
              <h5 className="text-sm font-bold text-gray-700">รายการรถในระบบ</h5>
            </div>
            <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Editable Price Table</span>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr>
                <th className={`${thClass} w-12 text-center`}>#</th>
                <th className={`${thClass} text-left`}>ข้อมูลตัวรถ / รุ่น</th>
                <th className={`${thClass} text-center`}>คุณลักษณะ</th>
                <th className={`${thClass} text-center`}>เลขตัวถัง</th>
                <th className={`${thClass} text-center`}>เลขเครื่อง</th>
                <th className={`${thClass} text-right text-accent-700`}>ต้นทุน (ก่อน VAT)</th>
                <th className={`${thClass} text-right`}>VAT ({vatRate}%)</th>
                <th className={`${thClass} text-right font-black text-gray-800`}>ทุนสุทธิ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {vehicleList.map((v, idx) => {
                const vatPerUnit = Math.round(((v.cost_price * vatRate) / 100) * 100) / 100;
                const costWithVat = v.cost_price + vatPerUnit;
                return (
                  <tr key={idx} className="group hover:bg-accent-50/30 transition-all bg-white">
                    <td className="px-4 py-5 text-center text-xs font-black text-gray-300">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-5">
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-gray-800 tracking-tight">{v.brand}</span>
                        <span className="text-[11px] font-bold text-gray-400 leading-tight mt-1 uppercase">{v.model} <span className="opacity-40">/ {v.variant || '-'}</span></span>
                      </div>
                    </td>
                    <td className="px-4 py-5 text-center">
                      <div className="flex flex-col text-[10px] items-center gap-1.5">
                        <span className="font-black text-gray-500 bg-gray-50 border border-gray-100 px-3 py-0.5 rounded-full shadow-sm">{v.color}</span>
                        <span className="text-accent-500 font-black tracking-tighter">{v.cc} CC</span>
                      </div>
                    </td>
                    <td className="px-4 py-5 text-center">
                       <span className="text-[12px] font-black text-blue-600 font-mono tracking-tighter bg-blue-50/50 px-2 py-0.5 rounded-lg border border-blue-100/50">{v.chassis_no}</span>
                    </td>
                    <td className="px-4 py-5 text-center">
                       <span className="text-[10px] text-gray-400 font-mono font-bold tracking-tight bg-gray-50/50 px-2 py-0.5 rounded-lg border border-gray-100">{v.engine_no}</span>
                    </td>
                    <td className="px-4 py-5 text-right">
                      <div className="inline-flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50/30 group-hover:bg-white group-hover:border-accent-400 transition-all focus-within:ring-4 focus-within:ring-accent-500/10 focus-within:border-accent-500 shadow-inner group-hover:shadow-md">
                        <span className="text-[10px] font-black text-accent-300">฿</span>
                        <input
                          type="number"
                          value={v.cost_price || ''}
                          onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value))}
                          className="w-32 bg-transparent outline-none text-right text-sm font-black text-accent-700 placeholder:text-gray-300"
                          placeholder="0.00"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-5 text-right">
                      <span className="text-xs font-bold text-gray-400 tabular-nums">
                        {vatPerUnit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-4 py-5 text-right pr-6">
                      <span className="text-sm font-black text-gray-900 tabular-nums tracking-tight">
                        {costWithVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Section */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden transition-all mx-0">
          <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-600 text-white rounded-lg shadow-lg shadow-emerald-100">
                   <TbReceiptTax size={18} />
                </div>
                <h5 className="text-sm font-black text-gray-700 uppercase tracking-tight">สรุปราคาต้นทุนสุทธิ (Financial Summary)</h5>
              </div>
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">Calculated Totals</span>
          </div>
          
          <div className="p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Left Side: Subtotals */}
              <div className="space-y-6 lg:pr-12 lg:border-r lg:border-gray-50">
                <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform">
                  <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-none">มูลค่าก่อนภาษี (Goods Value)</span>
                  <span className="text-2xl font-black text-gray-700 tabular-nums tracking-tight">
                    {amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform">
                  <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-none">ภาษี (VAT {vatRate}%)</span>
                  <span className="text-2xl font-black text-emerald-600 tabular-nums tracking-tight">
                    {vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="pt-4 border-t border-gray-50">
                  <p className="text-[10px] text-gray-400 font-bold italic flex items-center gap-2">
                    <TbInfoCircle size={14} className="text-emerald-400" />
                    * ปรับเศษภาษีได้ไม่เกิน ±0.03 ตามมาตรฐานกรมสรรพากร
                  </p>
                </div>
              </div>

              {/* Right Side: Grand Total Box */}
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl p-10 border border-orange-400 shadow-2xl shadow-orange-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                <div className="absolute -bottom-8 -left-8 opacity-20 group-hover:scale-110 transition-transform duration-700">
                  <TbCurrencyBaht size={160} className="text-white" />
                </div>
                
                <span className="text-[11px] font-black text-orange-100 uppercase tracking-[0.3em] block mb-6 relative z-10 opacity-80">
                  GRAND TOTAL / ยอดรวมสุทธิ
                </span>
                <div className="flex items-end justify-between gap-6 relative z-10">
                  <span className="text-3xl font-black text-orange-200 mb-2">฿</span>
                  <span className="text-5xl font-black text-white tabular-nums tracking-tighter flex-1 text-right drop-shadow-lg scale-y-110">
                    {totalAmountIncTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
};

export default CostVehicleForm;
