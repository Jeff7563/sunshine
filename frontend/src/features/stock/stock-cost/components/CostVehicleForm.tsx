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
                <th className={`${thClass} text-center`}>เลขตัวถัง / เลขเครื่อง</th>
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
                       <div className="flex flex-col gap-0.5 items-center">
                         <span className="text-[11px] font-black text-blue-600 font-mono tracking-tighter">{v.chassis_no}</span>
                         <span className="text-[10px] text-gray-400 font-mono opacity-80">{v.engine_no}</span>
                       </div>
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
      <div className="flex justify-end pr-2 pb-6">
        <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm w-full sm:w-[28rem] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:rotate-12 transition-transform">
               <TbCurrencyBaht size={120} />
            </div>

            <div className="flex items-center gap-3 mb-6 relative z-10 border-b border-gray-50 pb-3">
               <div className="p-2 bg-emerald-100/50 text-emerald-600 rounded-lg">
                  <TbReceiptTax size={20} />
               </div>
               <h3 className="text-lg font-bold text-gray-800 tracking-tight">สรุปราคาต้นทุนสุทธิ</h3>
            </div>
            
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center text-[12px]">
                <span className="font-bold text-gray-500 uppercase tracking-widest">มูลค่าสินค้าก่อนภาษี</span>
                <span className="font-black text-gray-700 text-sm">
                  {goodsValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center text-[12px]">
                <span className="font-bold text-gray-500 uppercase tracking-widest">ภาษีมูลค่าเพิ่ม ({vatRate}%)</span>
                <span className="font-black text-emerald-600 text-sm">
                  {vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="h-px bg-gray-100/80 my-2" />
              <div className="flex flex-col gap-1 py-4 px-6 bg-accent-50 rounded-2xl border border-accent-100 shadow-inner">
                <span className="text-[10px] font-black text-accent-500 uppercase tracking-[0.2em] ml-1">Grand Total / ยอดสุทธิ</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-black text-accent-600">฿</span>
                  <span className="text-3xl font-black text-accent-600 tabular-nums tracking-tighter">
                    {netTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-2 relative z-10">
               <div className="flex items-start gap-2 p-3 bg-amber-50/50 rounded-xl border border-amber-100/50">
                  <div className="mt-0.5 text-amber-500">•</div>
                  <p className="text-[10px] text-gray-500 font-bold italic leading-relaxed">
                    กรณีข้อมูลภาษีปัดเศษเล็กน้อย สามารถปรับแก้ได้ไม่เกิน ±0.03 เพื่อให้ตรงกับหน้าใบกำกับภาษีจริงและการลงบัญชี
                  </p>
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CostVehicleForm;
