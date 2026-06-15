import { useState, useMemo } from 'react';
import { FaRegFileExcel } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbX } from 'react-icons/tb';
import ModalFrame from '@/components/ui/Modal/ModalFrame';

import type { StockRepairItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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

  if (!isOpen) return null;

  return (
    <ModalFrame
      onClose={onClose}
      title="สอบถามรายการซ่อมรถยนต์ (Inquiry)"
      maxWidth="6xl"
    >
      <div className="flex flex-col h-full bg-white">
        {/* Search Header - V4 Style */}
        <div className="px-10 py-6 bg-gray-50/50 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 shrink-0">
          <div className="flex items-center gap-8">
            <div>
              <BodyText as="label" htmlFor="search-chassis" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-1.5 block px-1">ค้นหาจากหมายเลขตัวถัง / Search Chassis</BodyText>
              <div className="relative group/input">
                <TbBuildingWarehouse className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/input:text-primary-500 transition-colors" size={18} />
                <input
                  id="search-chassis"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="ระบุหมายเลขตัวถัง..."
                  className="bg-white pl-11 pr-12 py-3 rounded-xl text-sm w-full md:w-[400px] outline-none border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all  font-normal text-gray-700 shadow-sm"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-300 hover:text-gray-500 transition-colors"
                  >
                    <TbX size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            <BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-1">Results Summary</BodyText>
            <BodyText as="span" className="px-4 py-1.5 bg-primary-50 text-primary-600 rounded-full text-xs font-medium border border-primary-100">{filteredData.length} RECORDS FOUND</BodyText>
          </div>
        </div>

        {/* Modal Results Table - V4 Premium Style */}
        <div className="overflow-x-auto min-h-[500px] flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-20 bg-gray-950 border-b border-primary-500/30">
              <tr>
                <th className="px-10 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Job No.</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Date</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] text-center">Branch</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Chassis Number</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] text-right">Subtotal</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] text-right">VAT (7%)</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] text-right">Grand Total</th>
                <th className="px-10 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-32 text-center">
                    <div className="flex flex-col items-center gap-4 text-gray-200">
                      <TbFileDescription size={64} />
                      <SectionTitle as="p" className="!text-lg font-bold italic text-gray-300 uppercase tracking-widest">ไม่พบข้อมูลการซ่อมที่ค้นหา</SectionTitle>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => {
                  const subtotal = item.repair_items.reduce((sum, ri) => sum + (ri.quantity * ri.unit_cost), 0);
                  const isCancelled = !!item.cancelled_by;

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-primary-50/20 transition-all cursor-pointer group border-l-[4px] ${isCancelled ? 'border-transparent opacity-60' : 'border-transparent hover:border-primary-500'}`}
                      onClick={() => onSelect?.(item)}
                    >
                      <td className="px-10 py-5 font-bold text-gray-800 text-sm group-hover:text-primary-600 transition-colors">{item.job_no}</td>
                      <td className="px-6 py-5 text-gray-500 text-xs font-bold">{item.record_date}</td>
                      <td className="px-6 py-5 text-center text-xs font-bold text-gray-400">{item.branch_id}</td>
                      <td className="px-6 py-5  text-xs font-bold text-gray-500 group-hover:text-primary-600 transition-colors uppercase tracking-tight">{item.chassis_no}</td>
                      <td className="px-6 py-5 text-right font-bold text-gray-600 tabular-nums text-sm">{subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-5 text-right font-bold text-gray-400 tabular-nums text-xs">{(subtotal * 0.07).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-5 text-right font-bold text-indigo-600 tabular-nums text-sm bg-indigo-50/20 group-hover:bg-indigo-50/50 transition-colors">{(subtotal * 1.07).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-10 py-5 text-center">
                        {isCancelled ? (
                          <BodyText as="span" className="px-3 py-1 bg-red-50 text-red-500 rounded-full text-[10px] font-medium border border-red-100 uppercase tracking-widest shadow-sm">Cancelled</BodyText>
                        ) : (
                          <BodyText as="span" className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-medium border border-primary-100 uppercase tracking-widest shadow-sm">Active</BodyText>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Modal Summary Footer - V4 Premium Style */}
        <div className="px-10 py-8 bg-white border-t border-gray-100 flex flex-col xl:flex-row items-center justify-between gap-10 shrink-0 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.05)]">
          <button className="w-full xl:w-auto flex items-center justify-center gap-3 bg-primary-600 text-white px-8 py-3.5 rounded-2xl text-sm font-bold border border-primary-500 hover:bg-primary-700 transition-all shadow-xl shadow-primary-500/20 active:scale-95">
            <FaRegFileExcel size={18} /> Export to Excel
          </button>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-12 gap-y-6 w-full">
            <div className="flex flex-col items-end gap-1">
              <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] leading-none">Net Subtotal</BodyText>
              <BodyText as="span" className="text-2xl font-medium text-gray-700 tabular-nums tracking-tight">{totals.cost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
            </div>
            <div className="flex flex-col items-end gap-1 border-l border-gray-100 pl-12">
              <BodyText as="span" className="text-[10px] font-medium text-indigo-400 uppercase tracking-[0.2em] leading-none">VAT Total (7%)</BodyText>
              <BodyText as="span" className="text-2xl font-medium text-indigo-600 tabular-nums tracking-tight">{totals.vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
            </div>
            <div className="flex flex-col items-end border-l border-gray-100 pl-12">
              <BodyText as="span" className="text-[10px] font-medium text-primary-500 uppercase tracking-[0.2em] leading-none mb-1">Final Grand Total</BodyText>
              <div className="flex items-baseline gap-2">
                <BodyText as="span" className="text-sm font-medium text-gray-400">THB</BodyText>
                <BodyText as="span" className="text-4xl font-medium text-gray-950 tabular-nums tracking-tighter">{totals.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalFrame>
  );
};

export default RepairInquiryModal;
