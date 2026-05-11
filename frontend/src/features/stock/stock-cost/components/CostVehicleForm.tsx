import { TbFileDescription, TbCurrencyBaht, TbReceiptTax, TbChevronRight, TbInfoCircle } from 'react-icons/tb';

import type { CostVehicleItem } from '../types';

interface CostVehicleFormProps {
  vehicleList: CostVehicleItem[];
  vatRate: number;
  handleVehicleCostChange: (id: number, costPrice: number) => void;
  amountBeforeTaxValue: number;
  vatAmountValue: number;
  totalAmountIncTaxValue: number;
  isReadOnly?: boolean;
}

const CostVehicleForm = ({
  vehicleList,
  vatRate,
  handleVehicleCostChange,
  amountBeforeTaxValue,
  vatAmountValue,
  totalAmountIncTaxValue,
  isReadOnly = false
}: CostVehicleFormProps) => {
  if (vehicleList.length === 0) {
    return (
      <div className="text-center py-32 bg-white/40 border-2 border-dashed border-gray-200 rounded-[2.5rem] backdrop-blur-sm mx-10 mt-10">
        <div className="p-6 bg-gray-100/50 rounded-full w-fit mx-auto mb-6 border border-gray-100">
          <TbFileDescription className="w-16 h-16 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800 tracking-tight">ยังไม่มีรายการรถสำหรับเอกสารนี้</h3>
        <p className="text-base font-semibold text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed italic">กรุณาอ้างอิงเลขใบรับสินค้าเพื่อเริ่มรายการ...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-xl shadow-gray-200/40 transition-all">
        {/* Header Ribbon - V4 Professional Style */}
        <div className="bg-slate-900 px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-white/10 rounded-xl border border-white/10 shadow-inner">
              <TbFileDescription className="text-gray-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-white tracking-tight">รายการรถ</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-5 py-2 bg-white/10 rounded-xl border border-white/10 flex items-center gap-3">
              <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest leading-none">อัตราภาษี</span>
              <span className="text-base font-bold text-white tracking-tight">{vatRate}%</span>
            </div>
            <div className="px-5 py-2 bg-white/10 rounded-xl border border-white/10 flex items-center gap-3">
              <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest leading-none">จำนวนรถ</span>
              <span className="text-base font-bold text-white tracking-tight">{vehicleList.length}</span>
            </div>
          </div>
        </div>

        {/* Improved Cost Table Area */}
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-sm font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 w-16 text-center">ลำดับ</th>
                <th className="px-4 py-5 w-32">ยี่ห้อ</th>
                <th className="px-4 py-5 w-36">รุ่นสินค้า</th>
                <th className="px-4 py-5 text-center w-28">สีรถ</th>
                <th className="px-4 py-5 text-center w-24">ขนาด</th>
                <th className="px-4 py-5 w-52 text-center">หมายเลขตัวถัง</th>
                <th className="px-4 py-5 w-44 text-right font-bold text-orange-600 bg-orange-50/10">ต้นทุนก่อนภาษี</th>
                <th className="px-4 py-5 w-32 text-right">ภาษีมูลค่าเพิ่ม</th>
                <th className="px-8 py-5 w-44 text-right pr-10">ต้นทุนรวมสุทธิ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {vehicleList.map((v, idx) => {
                const vatPerUnit = Math.round(((v.cost_price * vatRate) / 100) * 100) / 100;
                const costWithVat = v.cost_price + vatPerUnit;
                return (
                  <tr key={idx} className="group hover:bg-gray-50/50 transition-all cursor-default">
                    <td className="px-8 py-5 text-center text-sm font-semibold text-gray-300">{(idx + 1).toString().padStart(2, '0')}</td>
                    <td className="px-4 py-5 text-sm font-bold text-gray-900 uppercase">{v.brand}</td>
                    <td className="px-4 py-5 text-sm font-semibold text-gray-600 uppercase">{v.model_desc}</td>
                    <td className="px-4 py-5 text-center">
                      <span className="text-sm font-semibold text-gray-500 bg-gray-50 px-3 py-1 rounded-lg border border-gray-100 uppercase">{v.color}</span>
                    </td>
                    <td className="px-4 py-5 text-center text-orange-600 font-bold text-sm uppercase">{v.cc} CC</td>
                    <td className="px-4 py-5 text-center font-semibold text-gray-400 text-sm tracking-tight group-hover:text-gray-900 transition-colors uppercase">{v.chassis_no}</td>
                    <td className="px-4 py-5 text-right bg-orange-50/5 group-hover:bg-orange-50 transition-colors">
                      <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2 focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-400 transition-all shadow-sm">
                        <span className="text-xs font-bold text-gray-300 uppercase leading-none">THB</span>
                        <input type="text" inputMode="decimal" value={v.cost_price || ''} onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value.replace(/[^0-9.]/g, '')))}
                          className={`w-24 bg-transparent outline-none text-right font-bold text-orange-600 text-sm ${isReadOnly ? 'pointer-events-none opacity-50' : ''}`} placeholder="0.00" disabled={isReadOnly} />
                      </div>
                    </td>
                    <td className="px-4 py-5 text-right font-semibold text-gray-500 text-sm tabular-nums">{vatPerUnit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-8 py-5 text-right pr-10">
                      <span className="text-base font-bold text-gray-900 tabular-nums">
                        {costWithVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Improved Subtotals Summary - V4 Premium Layout */}
        <div className="bg-gray-50/50 px-8 py-10 flex flex-col xl:flex-row items-center justify-between border-t border-gray-100 gap-8">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-white border border-gray-200 rounded-2xl text-emerald-500 shadow-sm"><TbInfoCircle size={28} /></div>
            <div className="flex flex-col select-none">
              <span className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-1.5">ตรวจสอบความถูกต้องทางภาษี</span>
              <p className="text-sm font-semibold text-gray-400 leading-relaxed max-w-xs">ยอดภาษีคำนวณตามอัตรากรมสรรพากร ({vatRate}%) เพื่อความถูกต้องของราคาทุนรายคัน</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-10">
            <div className="flex flex-col items-end gap-2">
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest leading-none">รวมต้นทุนก่อนภาษี</span>
              <div className="min-w-[180px] bg-white border border-gray-200 px-6 py-3 rounded-2xl text-right text-base font-bold text-gray-600 shadow-inner tabular-nums">
                {amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="text-sm font-semibold text-blue-500 uppercase tracking-widest leading-none">ภาษีมูลค่าเพิ่มสะสม</span>
              <div className="min-w-[180px] bg-blue-50/50 border border-blue-100 px-6 py-3 rounded-2xl text-right text-base font-bold text-blue-600 shadow-inner tabular-nums">
                {vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="text-sm font-bold text-orange-600 uppercase tracking-widest leading-none">ยอดเงินรวมสุทธิทั้งสิ้น</span>
              <div className="min-w-[220px] bg-white border-2 border-orange-500 px-8 py-3 rounded-2xl text-right text-2xl font-bold text-slate-900 shadow-xl shadow-orange-500/10 transition-all cursor-default ring-8 ring-orange-500/5 tabular-nums">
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
