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
      const vat = subtotal * 0.07;
      return { cost: acc.cost + subtotal, vat: acc.vat + vat, total: acc.total + (subtotal + vat) };
    }, { cost: 0, vat: 0, total: 0 });
  }, [filteredData]);

  return (
    <Modal open={isOpen} onClose={onClose} title="ประวัติการซ่อมและเบิกอะไหล่ (Inquiry)" maxWidth="max-w-7xl"
      icon={<TbCalendarSearch className="text-accent-500 w-5 h-5" />}>
      <div className="flex flex-col h-full bg-white">
        {/* Search Header */}
        <div className="px-8 py-5 bg-gray-50/30 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
           <div className="flex items-center gap-5">
              <label className="text-sm font-semibold text-gray-400 uppercase tracking-widest leading-none">Search Chassis</label>
              <div className="relative group/input">
                <TbTruckDelivery className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/input:text-accent-500 transition-colors" size={18} />
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="คีย์เลขตัวถัง..." 
                  className="bg-white pl-11 pr-12 py-2.5 rounded-2xl text-sm w-80 outline-none border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 transition-all font-mono font-semibold text-gray-700" />
                <button className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 bg-accent-50 text-accent-600 rounded-xl flex items-center justify-center hover:bg-accent-500 hover:text-white transition-all shadow-sm">
                  <FaMagnifyingGlass size={12} />
                </button>
              </div>
           </div>
           <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-[0.2em]">{filteredData.length} RECORDS FOUND</span>
        </div>

        {/* Modal Results Table */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-[10px] font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Job No.</th>
                <th className="px-4 py-4 uppercase">Date</th>
                <th className="px-4 py-4 text-center uppercase">Branch</th>
                <th className="px-4 py-4 uppercase">Chassis Number</th>
                <th className="px-4 py-4 text-right uppercase">Subtotal</th>
                <th className="px-4 py-4 text-right uppercase">VAT (7%)</th>
                <th className="px-4 py-4 text-right uppercase">Grand Total</th>
                <th className="px-8 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
              {filteredData.length === 0 ? (
                <tr><td colSpan={8} className="py-24 text-center"><div className="flex flex-col items-center gap-3 opacity-10"><TbFileDescription size={56} /><p className="text-base font-semibold italic">ไม่พบประวัติการทำรายการ</p></div></td></tr>
              ) : (
                filteredData.map((item) => {
                  const subtotal = item.repair_items.reduce((sum, ri) => sum + (ri.quantity * ri.unit_cost), 0);
                  return (
                    <tr key={item.id} className="hover:bg-accent-50/20 transition-all cursor-pointer group" onClick={() => onSelect?.(item)}>
                      <td className="px-8 py-4 font-semibold text-gray-800 text-[13px]">{item.job_no}</td>
                      <td className="px-4 py-4 text-gray-500 text-xs font-medium">{item.record_date}</td>
                      <td className="px-4 py-4 text-center text-xs font-semibold text-gray-300">{item.branch_id}</td>
                      <td className="px-4 py-4 font-mono text-xs font-semibold text-gray-400 group-hover:text-accent-600 transition-colors">{item.chassis_no}</td>
                      <td className="px-4 py-4 text-right font-medium text-gray-600 tabular-nums text-sm">{subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-4 text-right font-medium text-gray-400 tabular-nums text-xs">{ (subtotal * 0.07).toLocaleString('th-TH', { minimumFractionDigits: 2 }) }</td>
                      <td className="px-4 py-4 text-right font-semibold text-indigo-600 tabular-nums text-sm bg-indigo-50/20 group-hover:bg-indigo-50 transition-colors">{ (subtotal * 1.07).toLocaleString('th-TH', { minimumFractionDigits: 2 }) }</td>
                      <td className="px-8 py-4 text-center">
                        {item.cancelled_by ? (
                          <span className="px-2 py-0.5 bg-rose-50 text-rose-500 rounded text-[10px] font-semibold border border-rose-100 uppercase tracking-widest">Cancelled</span>
                        ) : <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[10px] font-semibold border border-emerald-100 uppercase tracking-widest">Active</span>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Modal Summary Footer */}
        <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex flex-col xl:flex-row items-center justify-between gap-6">
          <button className="flex items-center gap-2.5 bg-emerald-600 text-white px-6 py-2.5 rounded-2xl text-[13px] font-semibold border border-emerald-500 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/20 active:scale-95">
            <FaRegFileExcel size={16} /> Export to Excel
          </button>
          
          <div className="flex items-center gap-8">
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Net Total</span>
              <span className="text-xl font-semibold text-gray-600 tabular-nums">{totals.cost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex flex-col items-end gap-1 border-l border-gray-200 pl-8">
              <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-widest leading-none">VAT Accumulation</span>
              <span className="text-xl font-semibold text-indigo-600 tabular-nums">{totals.vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex flex-col items-end border-l border-gray-200 pl-8">
              <span className="text-[10px] font-semibold text-accent-600 uppercase tracking-widest leading-none mb-1">Final Grand Total</span>
              <span className="text-3xl font-semibold text-gray-900 tabular-nums tracking-tight">{totals.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default RepairInquiryModal;
