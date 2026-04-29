import { useMemo, useRef } from 'react';
import { FaMagnifyingGlass, FaArrowLeft } from 'react-icons/fa6';
import { TbTruckDelivery, TbCalendarSearch, TbFileDescription, TbFileImport } from 'react-icons/tb';
import type { StockRepairItem } from '../types';

interface RepairInquiryViewProps {
  data: StockRepairItem[];
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  onLookup: () => void;
  onSelect?: (item: StockRepairItem) => void;
  onBack: () => void;
}

const RepairInquiryView = ({ data, searchTerm, setSearchTerm, onLookup, onSelect, onBack }: RepairInquiryViewProps) => {

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredData = useMemo(() => {
    return data.filter(item => 
      item.chassis_no.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  const totals = useMemo(() => {
    return filteredData.reduce((acc, curr) => {
      const subtotal = curr.repair_items.reduce((sum, item) => sum + (item.quantity * item.unit_cost), 0);
      const vat = Math.round(subtotal * (curr.vat_rate / 100) * 100) / 100;
      return { cost: acc.cost + subtotal, vat: acc.vat + vat, total: acc.total + (subtotal + vat) };
    }, { cost: 0, vat: 0, total: 0 });
  }, [filteredData]);

  const handleImport = () => fileInputRef.current?.click();

  return (
    <div className="flex flex-col h-full animate-in slide-in-from-bottom-4 duration-500">
      {/* Premium Navigation Header */}
      <div className="bg-white px-8 py-6 border-b border-gray-100 flex items-center justify-between shadow-sm relative z-20">
        <div className="flex items-center gap-5">
          <button onClick={onBack} className="p-3 hover:bg-gray-50 text-gray-400 rounded-2xl transition-all active:scale-95 border border-gray-100 shadow-sm">
            <FaArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-4">
             <div className="p-3 bg-accent-50 text-accent-500 rounded-2xl border border-accent-100 shadow-inner">
                <TbCalendarSearch size={24} />
             </div>
             <div>
                <h3 className="text-xl font-semibold text-gray-800 tracking-tight">ประวัติรายการซ่อมรายคัน</h3>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em] mt-0.5">Individual Vehicle Service History Inquiry</p>
             </div>
          </div>
        </div>
        <button onClick={onBack} className="px-6 py-2.5 bg-gray-50 text-gray-500 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all text-[13px] font-semibold border border-gray-200">
          ยกเลิกรายการ
        </button>
      </div>

      <div className="flex-1 min-h-0 px-8 py-8 bg-gray-50/20">
        {/* Search Criteria Section */}
        <section className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex flex-col xl:flex-row xl:items-center justify-between gap-8 mb-8 overflow-hidden relative group">
           <div className="absolute top-0 right-0 w-48 h-48 bg-accent-50 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
           
           <div className="flex flex-col gap-1.5 relative z-10">
              <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-3">
                <TbTruckDelivery className="text-accent-500" size={20} />
                ระบุหมายเลขตัวถัง (Search Criteria)
              </h4>
              <p className="text-sm font-medium text-gray-500 leading-relaxed max-w-lg">ระบุเลขตัวถังหรือเลขที่ JOB เพื่อประมวลผลประวัติงานเริ่มและเบิกอะไหล่ทั้งหมด</p>
           </div>

           <div className="flex items-center gap-3 bg-gray-50 p-2.5 rounded-2xl border border-gray-100 relative z-10 shadow-inner">
              <div className="relative group/input">
                <TbTruckDelivery className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/input:text-accent-500 transition-colors" size={20} />
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="คีย์ตัวเลขเพื่อค้นหา..." 
                  className="bg-white pl-12 pr-12 py-3 rounded-xl text-sm w-[400px] outline-none border border-gray-100 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 transition-all font-mono font-semibold text-gray-700 shadow-sm" />
                <button onClick={onLookup} className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 bg-accent-600 text-white rounded-lg flex items-center justify-center hover:bg-accent-700 transition-all shadow-md active:scale-90">
                  <FaMagnifyingGlass size={14} />
                </button>
              </div>
           </div>
        </section>

        {/* Detailed Table section */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/40 overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-800 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] border-b border-gray-700">
                  <th className="px-8 py-5">Job ID</th>
                  <th className="px-4 py-5 uppercase">Date</th>
                  <th className="px-4 py-5 text-center uppercase">Branch</th>
                  <th className="px-4 py-5 uppercase">CHASSIS Number</th>
                  <th className="px-4 py-5 text-right uppercase bg-black/5">Cost Amount</th>
                  <th className="px-4 py-5 text-right uppercase bg-black/5">VAT (7%)</th>
                  <th className="px-4 py-5 text-right uppercase bg-black/5">Grand Total</th>
                  <th className="px-8 py-5 text-center uppercase tracking-normal">Staff / Cancelled</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 bg-white">
                {filteredData.length === 0 ? (
                  <tr><td colSpan={8} className="py-24 text-center"><div className="flex flex-col items-center gap-4 opacity-10"><TbFileDescription size={64} /><p className="text-lg font-semibold italic">ไม่พบข้อมูลตามเงื่อนไขที่ระบุ</p></div></td></tr>
                ) : (
                  filteredData.map((item) => {
                    const subtotal = item.repair_items.reduce((sum, ri) => sum + (ri.quantity * ri.unit_cost), 0);
                    const total = subtotal * 1.07;
                    return (
                      <tr key={item.id} className="hover:bg-accent-50/20 transition-all cursor-pointer group" onClick={() => onSelect?.(item)}>
                        <td className="px-8 py-4 font-semibold text-gray-800 text-[13px]">{item.job_no}</td>
                        <td className="px-4 py-4 text-gray-500 font-medium text-xs">{item.record_date}</td>
                        <td className="px-4 py-4 text-center text-[11px] font-semibold text-gray-300">{item.branch_id}</td>
                        <td className="px-4 py-4 font-mono text-xs font-semibold text-gray-400 tracking-tight group-hover:text-accent-600 transition-colors">{item.chassis_no}</td>
                        <td className="px-4 py-4 text-right font-medium text-gray-600 tabular-nums text-sm bg-gray-50/30">{subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                        <td className="px-4 py-4 text-right font-medium text-gray-400 tabular-nums text-xs bg-gray-50/30">{ (subtotal * 0.07).toLocaleString('th-TH', { minimumFractionDigits: 2 }) }</td>
                        <td className="px-4 py-4 text-right font-semibold text-emerald-600 tabular-nums text-sm bg-emerald-50/20">{total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                        <td className="px-8 py-4 text-center">
                          {item.cancelled_by ? (
                            <span className="text-[10px] font-semibold px-2.5 py-1 bg-rose-50 text-rose-600 rounded-lg border border-rose-100 uppercase tracking-widest">{item.cancelled_by}</span>
                          ) : <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em]">{item.staff_id}</span>}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Luxury Footer with Totals */}
          <div className="px-8 py-8 bg-gray-50/50 flex flex-col xl:flex-row items-center justify-between border-t border-gray-100 gap-8">
            <div className="flex flex-col gap-2">
              <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" />
              <button 
                onClick={handleImport}
                className="px-8 py-3.5 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all active:scale-95 flex items-center gap-3 font-semibold text-sm shadow-xl shadow-emerald-500/20 border border-emerald-500"
              >
                <TbFileImport size={20} /> Import External History (Excel)
              </button>
            </div>
            
            <div className="flex flex-wrap items-center justify-end gap-6 text-right">
              <div className="flex flex-col items-end gap-1.5">
                 <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mr-1">Cost Subtotal</span>
                 <div className="px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-right tabular-nums text-sm font-semibold text-gray-500 shadow-inner min-w-[160px]">
                   {totals.cost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                 <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-widest mr-1">VAT Accumulation</span>
                 <div className="px-5 py-2.5 bg-indigo-50/50 border border-indigo-100 rounded-2xl text-right tabular-nums text-sm font-semibold text-indigo-600 shadow-inner min-w-[160px]">
                   {totals.vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                 <span className="text-[10px] font-semibold text-accent-700 uppercase tracking-widest mr-1">Grand Total Sum</span>
                 <div className="px-6 py-2.5 bg-white border-2 border-accent-500 rounded-2xl text-right tabular-nums text-xl font-semibold text-gray-900 shadow-lg min-w-[200px] ring-8 ring-accent-500/5">
                   {totals.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairInquiryView;
