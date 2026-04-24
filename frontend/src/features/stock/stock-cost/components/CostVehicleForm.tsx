import { TbFileDescription, TbCurrencyBaht, TbReceiptTax, TbChevronRight } from 'react-icons/tb';

interface CostVehicleFormProps {
  vehicleList: any[];
  vatRate: number;
  handleVehicleCostChange: (id: number, costPrice: number) => void;
  goodsValue: number;
  vatAmount: number;
  netTotal: number;
}

const CostVehicleForm = ({
  vehicleList,
  vatRate,
  handleVehicleCostChange,
  goodsValue,
  vatAmount,
  netTotal,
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
    <div className="bg-gray-50/50 p-8 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {/* Header Section */}
      <div className="flex items-center justify-between mb-0 border-b border-gray-200/60 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent-100/50 text-accent-600 rounded-xl shadow-inner">
            <TbChevronRight size={20} />
          </div>
          <h4 className="text-lg font-bold text-gray-800 tracking-tight">รายการรถยนต์และราคาต้นทุน</h4>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-white border border-gray-200 rounded-lg shadow-sm">
           <span className="text-[10px] font-bold text-gray-400 uppercase">VAT Rate</span>
           <span className="text-xs font-black text-emerald-600">{vatRate}%</span>
        </div>
      </div>

      <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
        <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="p-1 px-2 bg-accent-500 text-white rounded text-[10px] font-black">{vehicleList.length}</span>
              <h5 className="text-sm font-bold text-gray-700">รายการรถในระบบ</h5>
            </div>
            <span className="text-[10px] font-bold text-gray-400 uppercase italic opacity-60">Editable Price Table</span>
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
                <th className={`${thClass} text-right text-accent-600`}>ต้นทุน (ก่อน VAT)</th>
                <th className={`${thClass} text-right`}>VAT ({vatRate}%)</th>
                <th className={`${thClass} text-right font-black text-gray-800`}>ทุนสุทธิ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {vehicleList.map((v, idx) => {
                const vatPerUnit = Math.round(((v.cost_price * vatRate) / 100) * 100) / 100;
                const costWithVat = v.cost_price + vatPerUnit;
                return (
                  <tr key={idx} className="group hover:bg-accent-50/20 transition-all bg-white">
                    <td className="px-4 py-4 text-center text-xs font-bold text-gray-400">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-800 tracking-tight">{v.brand}</span>
                        <span className="text-[11px] font-medium text-gray-500 leading-tight mt-0.5">{v.model} <span className="opacity-60">/ {v.variant || '-'}</span></span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex flex-col text-[10px] items-center">
                        <span className="font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">{v.color}</span>
                        <span className="text-gray-400 mt-1 font-medium">{v.cc} CC</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                       <span className="text-[11px] font-black text-blue-600 font-mono tracking-tighter">{v.chassis_no}</span>
                    </td>
                    <td className="px-4 py-4 text-center border-l border-gray-50/50">
                       <span className="text-[10px] text-gray-400 font-mono font-bold">{v.engine_no}</span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5 border border-gray-100 rounded-xl px-3 py-2 bg-gray-50/50 group-hover:bg-white group-hover:border-accent-200 transition-all focus-within:ring-4 focus-within:ring-accent-500/10 focus-within:border-accent-500">
                        <span className="text-[10px] font-black text-accent-400">฿</span>
                        <input
                          type="number"
                          value={v.cost_price || ''}
                          onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value))}
                          className="w-28 bg-transparent outline-none text-right text-sm font-black text-accent-700 placeholder:text-gray-300"
                          placeholder="0.00"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className="text-xs font-bold text-gray-500 tabular-nums">
                        {vatPerUnit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right pr-6">
                      <span className="text-sm font-black text-gray-800 tabular-nums tracking-tight">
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
      {/* Integrated Standard-Width Summary Section */}
      <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden transition-all hover:shadow-md mx-0">
          <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-100/50 text-emerald-600 rounded-lg shadow-inner">
                   <TbReceiptTax size={18} />
                </div>
                <h5 className="text-sm font-bold text-gray-700">สรุปราคาต้นทุนสุทธิ (Financial Summary)</h5>
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase italic opacity-60">Calculated Totals</span>
          </div>
          
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left Side: Subtotals */}
              <div className="space-y-5 lg:pr-12 lg:border-r lg:border-gray-100">
                <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform">
                  <span className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">มูลค่าก่อนภาษี (Goods Value)</span>
                  <span className="text-xl font-bold text-gray-700 tabular-nums">
                    {goodsValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform">
                  <span className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">ภาษี (VAT {vatRate}%)</span>
                  <span className="text-xl font-bold text-emerald-600 tabular-nums">
                    {vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-50">
                  <p className="text-[10px] text-gray-400 font-bold italic">
                    * ปรับเศษภาษีได้ไม่เกิน ±0.03 ตามมาตรฐานกรมสรรพากร
                  </p>
                </div>
              </div>

              {/* Right Side: Grand Total Box */}
              <div className="bg-orange-50/80 rounded-2xl p-8 border border-orange-100 shadow-inner group-hover:bg-orange-50 transition-colors relative overflow-hidden">
                <div className="absolute -top-4 -right-4 opacity-[0.05] pointer-events-none">
                  <TbCurrencyBaht size={120} className="text-orange-900" />
                </div>
                
                <span className="text-xs font-black text-orange-600 uppercase tracking-[0.2em] block mb-4 relative z-10">
                  GRAND TOTAL / ยอดรวมสุทธิ
                </span>
                <div className="flex items-center justify-between gap-6 relative z-10">
                  <span className="text-2xl font-black text-orange-600">฿</span>
                  <span className="text-4xl font-black text-orange-700 tabular-nums tracking-tight flex-1 text-right">
                    {netTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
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
