import { useState, useMemo } from 'react';
import { FaMagnifyingGlass, FaRegFileExcel } from 'react-icons/fa6';
import { TbTruckDelivery, TbCalendarSearch, TbFileDescription } from 'react-icons/tb';
import Modal from '../../components/Modal';
import type { StockRepairItem } from '../types';

interface RepairInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: StockRepairItem[];
  onSelect?: (item: StockRepairItem) => void;
}

const RepairInquiryModal = ({ isOpen, onClose, data, onSelect }: RepairInquiryModalProps) => {
  const [searchTerm, setSearchTerm] = useState('');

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

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="สอบถามรายการซ่อมแต่ละคัน"
      maxWidth="max-w-6xl"
      icon={<TbCalendarSearch className="text-accent-500 w-5 h-5" />}
    >
      <div className="flex flex-col h-full bg-white">
        {/* Search Bar section aligned with project style */}
        <div className="px-6 py-4 bg-gray-50/30 border-b border-gray-100 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <label className="text-[13px] font-bold text-gray-600">ค้นหาตามหมายเลขตัวถัง:</label>
              <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-gray-200">
                <div className="relative group">
                  <TbTruckDelivery className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-accent-500 transition-colors" size={16} />
                  <input 
                    type="text" 
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="คีย์ VIN 17 หลัก..." 
                    className="bg-white pl-9 pr-4 py-1.5 rounded-lg text-sm w-72 outline-none focus:ring-2 focus:ring-accent-100 focus:border-accent-400 transition-all font-mono font-bold"
                  />
                  <div className="absolute right-1 top-1/2 -translate-y-1/2">
                    <button className="w-7 h-7 bg-accent-50 text-accent-500 rounded-md flex items-center justify-center hover:bg-accent-500 hover:text-white transition-all shadow-sm">
                      <FaMagnifyingGlass className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
           </div>
           <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest hidden md:block">Repair History Lookup</p>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-x-auto custom-scrollbar p-2">
          <table className="w-full text-left border-collapse text-xs min-w-[1240px]">
            <thead>
              <tr className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-200">
                <th className="px-4 py-3 text-center w-12">#</th>
                <th className="px-4 py-3">เลขที่ใบ JOB</th>
                <th className="px-4 py-3">วันที่ JOB</th>
                <th className="px-4 py-3 text-center">รหัสสาขา</th>
                <th className="px-4 py-3">หมายเลขตัวถัง</th>
                <th className="px-4 py-3 text-right bg-blue-50/20">มูลค่าต้นทุน</th>
                <th className="px-4 py-3 text-right bg-emerald-50/20">ภาษี</th>
                <th className="px-4 py-3 text-right bg-indigo-50/20">ยอดรวมภาษี</th>
                <th className="px-4 py-3 text-center">รหัสพนักงาน</th>
                <th className="px-4 py-3 text-center">รหัสช่างซ่อม</th>
                <th className="px-4 py-3 text-center">ผู้ยกเลิก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-24 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      <TbFileDescription size={48} />
                      <p className="text-sm font-bold">ไม่พบข้อมูลประวัติการซ่อม</p>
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
                      className="hover:bg-accent-50/50 transition-colors cursor-pointer group"
                      onClick={() => onSelect?.(item)}
                    >
                      <td className="px-4 py-3 text-center text-xs font-bold text-gray-300 group-hover:text-accent-500">{idx + 1}</td>
                      <td className="px-4 py-3 font-black text-gray-700">{item.job_no}</td>
                      <td className="px-4 py-3 text-gray-500 font-bold">{item.record_date}</td>
                      <td className="px-4 py-3 text-center text-[11px] font-black text-gray-400">{item.branch_id}</td>
                      <td className="px-4 py-3 font-black text-blue-600 font-mono tracking-tighter">{item.chassis_no}</td>
                      <td className="px-4 py-3 text-right font-bold text-gray-600 tabular-nums">{subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600 tabular-nums">{vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 text-right font-black text-indigo-700 tabular-nums">{total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 text-center text-[11px] font-bold text-gray-500">{item.staff_id || '-'}</td>
                      <td className="px-4 py-3 text-center text-[11px] font-bold text-gray-500">{item.mechanic_id || '-'}</td>
                      <td className="px-4 py-3 text-center">
                        {item.cancelled_by ? (
                          <span className="text-[10px] font-black px-2 py-0.5 bg-rose-100 text-rose-600 rounded-lg">{item.cancelled_by}</span>
                        ) : <span className="text-gray-200">--</span>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer with Totals - Standardized */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between rounded-b-2xl">
          <button className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-5 py-2 rounded-xl text-[13px] font-bold border border-emerald-100 hover:bg-emerald-100 transition-all shadow-sm active:scale-95">
            <FaRegFileExcel className="w-4 h-4" /> Export เป็น Excel
          </button>
          
          <div className="flex items-center gap-10">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Subtotal Cost</span>
              <span className="text-lg font-bold text-gray-600 tabular-nums">{totals.cost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex flex-col items-end border-l border-gray-200 pl-10">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest leading-none">VAT Summary</span>
              <span className="text-lg font-bold text-emerald-600 tabular-nums">{totals.vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex flex-col items-end border-l-4 border-indigo-100 pl-10">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none mb-1">Grand Total</span>
              <span className="text-3xl font-black text-indigo-700 tabular-nums tracking-tighter drop-shadow-sm">{totals.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default RepairInquiryModal;
