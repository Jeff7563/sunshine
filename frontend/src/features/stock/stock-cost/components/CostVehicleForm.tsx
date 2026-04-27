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
    <div className="bg-transparent flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500 p-2">
      
      {/* Header Section */}
      <div className="flex items-center justify-between mb-0 border-b border-gray-200 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-accent-600 text-white rounded-xl shadow-lg shadow-accent-100">
            <TbChevronRight size={22} />
          </div>
          <h4 className="text-lg font-bold text-gray-800 tracking-tight">รายการรถและรายละเอียดราคาต้นทุนรายคัน</h4>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-2xl shadow-sm">
           <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest">VAT Rate</span>
           <span className="text-sm font-bold text-indigo-600">{vatRate}%</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/30 overflow-hidden transition-all">
        <div className="bg-gray-50/50 px-8 py-5 border-b border-gray-100 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="p-1 px-3 bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-sm">{vehicleList.length} รายการ</span>
              <h5 className="text-sm font-bold text-gray-700">รายการรถในระบบ (Chassis List)</h5>
            </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr>
                <th className={`${thClass} w-12 text-center`}>#</th>
                <th className={`${thClass} text-left`}>ข้อมูลรถ / รุ่น</th>
                <th className={`${thClass} text-center`}>สี / CC</th>
                <th className={`${thClass} text-center`}>หมายเลขตัวถัง</th>
                <th className={`${thClass} text-center`}>หมายเลขเครื่อง</th>
                <th className={`${thClass} text-right text-accent-700`}>ต้นทุน (ก่อน VAT)</th>
                <th className={`${thClass} text-right`}>VAT ({vatRate}%)</th>
                <th className={`${thClass} text-right font-bold text-gray-800`}>ราคารวมภาษี</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {vehicleList.map((v, idx) => {
                const vatPerUnit = Math.round(((v.cost_price * vatRate) / 100) * 100) / 100;
                const costWithVat = v.cost_price + vatPerUnit;
                return (
                  <tr key={idx} className="group hover:bg-indigo-50/30 transition-all duration-300">
                    <td className="px-4 py-5 text-center text-xs font-bold text-gray-300">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-5">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-800 tracking-tight">{v.brand}</span>
                        <span className="text-[11px] font-bold text-gray-400 leading-tight mt-1">{v.model} {v.variant && <span className="opacity-60">/ {v.variant}</span>}</span>
                      </div>
                    </td>
                    <td className="px-4 py-5 text-center">
                      <div className="flex flex-col text-[11px] items-center gap-1">
                        <span className="font-bold text-gray-600 bg-gray-100 px-2.5 py-0.5 rounded-full border border-gray-200">{v.color}</span>
                        <span className="text-accent-600 font-bold tracking-tight">{v.cc} CC</span>
                      </div>
                    </td>
                    <td className="px-4 py-5 text-center font-mono font-bold text-indigo-600 text-sm tracking-tighter">
                       {v.chassis_no}
                    </td>
                    <td className="px-4 py-5 text-center font-mono text-xs text-gray-400 font-bold">
                       {v.engine_no}
                    </td>
                    <td className="px-4 py-5 text-right">
                      <div className="inline-flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50/50 group-hover:bg-white group-hover:border-accent-400 transition-all shadow-inner focus-within:ring-4 focus-within:ring-accent-500/10 focus-within:border-accent-500">
                        <span className="text-[10px] font-bold text-accent-300">฿</span>
                        <input
                          type="number"
                          value={v.cost_price || ''}
                          onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value))}
                          className="w-32 bg-transparent outline-none text-right text-sm font-bold text-accent-700"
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
                      <span className="text-sm font-bold text-gray-900 tabular-nums">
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

      {/* Financial Summary Section */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/30 overflow-hidden transition-all">
          <div className="bg-gray-50/50 px-8 py-5 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-100">
                 <TbReceiptTax size={20} />
              </div>
              <h5 className="text-sm font-bold text-gray-700">สรุปราคาต้นทุนสุทธิ (Financial Summary)</h5>
          </div>
          
          <div className="p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Left Side: Detail Totals */}
              <div className="space-y-6 lg:pr-12 lg:border-r lg:border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">มูลค่าก่อนภาษี (Goods Value)</span>
                  <span className="text-2xl font-bold text-gray-700 tabular-nums">
                    {amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">ภาษีมูลค่าเพิ่ม (VAT {vatRate}%)</span>
                  <span className="text-2xl font-bold text-emerald-600 tabular-nums">
                    {vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="pt-6 border-t border-gray-50">
                  <p className="text-[11px] text-gray-400 font-bold italic flex items-center gap-2">
                    <TbInfoCircle size={16} className="text-emerald-400" />
                    * การคำนวณภาษีเป็นไปตามมาตรฐานสรรพากร (±0.03)
                  </p>
                </div>
              </div>

              {/* Right Side: High-Impact Grand Total */}
              <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-10 border border-indigo-400 shadow-2xl shadow-indigo-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                <div className="absolute -bottom-6 -left-6 opacity-10 group-hover:scale-110 transition-transform duration-700">
                   <TbCurrencyBaht size={140} className="text-white" />
                </div>
                
                <span className="text-[11px] font-bold text-indigo-200 uppercase tracking-[0.3em] block mb-6 relative z-10">ยอดรวมต้นทุนสุทธิ / GRAND TOTAL</span>
                <div className="flex items-end justify-end gap-4 relative z-10">
                   <span className="text-3xl font-bold text-indigo-300 mb-2">฿</span>
                   <span className="text-5xl font-bold text-white tabular-nums tracking-tighter drop-shadow-lg">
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
