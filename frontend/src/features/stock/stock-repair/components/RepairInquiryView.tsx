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
      return {
        cost: acc.cost + subtotal,
        vat: acc.vat + vat,
        total: acc.total + (subtotal + vat)
      };
    }, { cost: 0, vat: 0, total: 0 });
  }, [filteredData]);

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-full animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Sticky Header - Standard Pattern */}
      <div className="bg-white px-8 py-5 border-b border-gray-100 flex items-center justify-between shadow-sm relative z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2.5 hover:bg-gray-100 text-gray-400 rounded-xl transition-all active:scale-90 border border-transparent hover:border-gray-200"
          >
            <FaArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-3">
             <div className="p-2 bg-teal-50 text-teal-600 rounded-xl border border-teal-100 shadow-sm">
                <TbCalendarSearch size={22} />
             </div>
             <div>
                <h3 className="text-xl font-black text-gray-800 tracking-tight">สอบถามรายการซ่อมแต่ละคัน</h3>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">Repair Inquiry / Individual Vehicle History</p>
             </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <button 
             onClick={onBack}
             className="px-6 py-2 border border-gray-200 rounded-xl hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 bg-white text-[13px] font-bold text-gray-600 transition-all active:scale-95 shadow-sm"
           >
             Close (ปิดหน้าต่าง)
           </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 px-8 py-8 bg-gray-50/10">
        {/* Search Bar section */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 overflow-hidden relative group/search">
           <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2" />
           
           <div className="flex flex-col gap-1 relative z-10">
              <h4 className="font-bold text-gray-700 flex items-center gap-2">
                <TbTruckDelivery className="text-teal-600" size={18} />
                ระบุหมายเลขตัวถัง
              </h4>
              <p className="text-xs text-gray-400">ค้นหาประวัติการซ่อมและเบิกอะไหล่รายคันเพื่อตรวจสอบต้นทุนสะสม</p>
           </div>

           <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-200 relative z-10">
              <div className="relative group/input">
                <TbTruckDelivery className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/input:text-teal-500 transition-colors" size={18} />
                <input 
                  type="text" 
                  value={searchTerm} 
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="คีย์เลขตัวถัง..." 
                  className="bg-white pl-11 pr-12 py-2.5 rounded-xl text-sm w-96 outline-none border border-gray-100 focus:border-teal-400 focus:ring-4 focus:ring-teal-500/10 transition-all font-mono font-bold"
                />
                <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button 
                    onClick={onLookup}
                    className="w-9 h-9 bg-[#0D7A74] text-white rounded-xl flex items-center justify-center hover:bg-[#0A625D] transition-all shadow-lg active:scale-90"
                  >
                    <FaMagnifyingGlass className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
           </div>
        </section>

        {/* Table Content */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse text-xs min-w-[1240px]">
              <thead>
                <tr className="bg-[#0D7A74] text-[10px] font-black text-white uppercase tracking-[0.15em]">
                  <th className="px-6 py-4 text-center w-12 border-r border-white/10"></th>
                  <th className="px-6 py-4 border-r border-white/10">เลขที่ใบ JOB</th>
                  <th className="px-6 py-4 border-r border-white/10">วันที่ JOB</th>
                  <th className="px-6 py-4 text-center border-r border-white/10">รหัสสาขา</th>
                  <th className="px-6 py-4 border-r border-white/10">หมายเลขตัวถัง</th>
                  <th className="px-6 py-4 text-right border-r border-white/10 bg-black/10">มูลค่าต้นทุน</th>
                  <th className="px-6 py-4 text-right border-r border-white/10 bg-black/10">ภาษี</th>
                  <th className="px-6 py-4 text-right border-r border-white/10 bg-black/10">ยอดรวมภาษี</th>
                  <th className="px-6 py-4 text-center border-r border-white/10">รหัสพนักงาน</th>
                  <th className="px-6 py-4 text-center border-r border-white/10">รหัสช่างซ่อม</th>
                  <th className="px-6 py-4 text-center">ผู้ยกเลิก</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-32 text-center">
                      <div className="flex flex-col items-center gap-4 opacity-20">
                        <TbFileDescription size={48} />
                        <p className="text-base font-bold">ยังไม่พบข้อมูลประวัติการซ่อม</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item, idx) => {
                    const subtotal = item.repair_items.reduce((sum, ri) => sum + (ri.quantity * ri.unit_cost), 0);
                    const vat = Math.round(subtotal * (item.vat_rate / 100) * 100) / 100;
                    const total = subtotal + vat;

                    return (
                      <tr 
                        key={item.id} 
                        className="hover:bg-teal-50/50 transition-all cursor-pointer group/row"
                        onClick={() => onSelect?.(item)}
                      >
                        <td className="px-6 py-3 text-center border-r border-gray-50">
                           <div className="w-1.5 h-3 bg-teal-600 rounded-full mx-auto self-center opacity-0 group-hover/row:opacity-100 transition-opacity" />
                        </td>
                        <td className="px-6 py-3 font-bold text-gray-700 border-r border-gray-50">{item.job_no}</td>
                        <td className="px-6 py-3 text-gray-500 font-medium border-r border-gray-50">{item.record_date}</td>
                        <td className="px-6 py-3 text-center text-gray-400 border-r border-gray-50">{item.branch_id}</td>
                        <td className="px-6 py-3 font-bold text-teal-800 font-mono border-r border-gray-50">{item.chassis_no}</td>
                        <td className="px-6 py-3 text-right font-medium text-gray-600 tabular-nums border-r border-gray-50 bg-gray-50/30 group-hover/row:bg-teal-50/30 transition-colors">{subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                        <td className="px-6 py-3 text-right font-medium text-gray-600 tabular-nums border-r border-gray-50 bg-gray-50/30 group-hover/row:bg-teal-50/30 transition-colors">{vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                        <td className="px-6 py-3 text-right font-bold text-gray-800 tabular-nums border-r border-gray-50 bg-gray-50/30 group-hover/row:bg-teal-50/30 transition-colors">{total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                        <td className="px-6 py-3 text-center text-gray-400 border-r border-gray-50">{item.staff_id || '-'}</td>
                        <td className="px-6 py-3 text-center text-gray-400 border-r border-gray-50">{item.mechanic_id || '-'}</td>
                        <td className="px-6 py-3 text-center">
                          {item.cancelled_by ? (
                            <span className="text-[10px] font-black px-2 py-0.5 bg-rose-100 text-rose-600 rounded">{item.cancelled_by}</span>
                          ) : <span className="text-gray-200">--</span>}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer with Totals - Matching Premium Screenshot */}
          <div className="px-8 py-6 bg-gray-100/80 flex items-center justify-between border-t border-gray-200">
            <div className="flex flex-col gap-2">
              <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" />
              <button 
                onClick={handleImport}
                className="px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all active:scale-95 flex items-center gap-3 group/import font-bold text-sm"
              >
                <TbFileImport className="w-5 h-5 group-hover/import:scale-110 transition-transform" /> 
                Import ข้อมูลจาก Excel
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">ต้นทุนก่อนภาษี</span>
                 <div className="w-48 bg-gray-200/50 border border-gray-300 px-5 py-2.5 rounded-xl text-right tabular-nums text-[15px] font-black text-gray-600 shadow-inner">
                   {totals.cost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mr-1">ภาษีมูลค่าเพิ่ม</span>
                 <div className="w-48 bg-indigo-50 border border-indigo-100 px-5 py-2.5 rounded-xl text-right tabular-nums text-[15px] font-black text-indigo-600 shadow-inner">
                   {totals.vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                 </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[10px] font-black text-[#0D7A74] uppercase tracking-widest mr-1">ยอดเงินรวมสุทธิ</span>
                 <div className="w-56 bg-white border-2 border-teal-500 px-5 py-2.5 rounded-xl text-right tabular-nums text-[18px] font-black text-gray-900">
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
