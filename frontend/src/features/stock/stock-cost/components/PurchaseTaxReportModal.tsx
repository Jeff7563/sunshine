import { useState } from 'react';
import { Modal } from '../../components';
import { TbReceiptTax, TbDownload, TbPrinter, TbCalendarSearch, TbFilter, TbSortAscending } from 'react-icons/tb';
import type { PurchaseTaxReportFilter } from '../types';

interface PurchaseTaxReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  branches: any[];
  creditors: any[];
  onViewReport: (filters: PurchaseTaxReportFilter) => void;
}

const PurchaseTaxReportModal = ({ isOpen, onClose, branches, creditors, onViewReport }: PurchaseTaxReportModalProps) => {
  const [filter, setFilter] = useState<PurchaseTaxReportFilter>({
    branch_id: 0,
    creditor_code: '',
    date_from: (new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]) || "",
    date_to: (new Date().toISOString().split('T')[0]) || "",
    sort_by: 'tax_invoice_date',
    tax_type: 'all',
    report_type: 'all',
  });

  const inputClass = "w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white font-medium transition-all shadow-sm";
  const labelClass = "text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5 block ml-1";

  const handlePreview = () => {
    onViewReport(filter);
  };

  const handleExport = () => {
    // In a real app, this would directly trigger a download with these filters
    console.log('Exporting Excel with filters:', filter);
    onViewReport({ ...filter, autoExport: true } as any); // Hint for auto-export if needed
  };

  return (
    <Modal title="รายงานภาษีซื้อ (Purchase Tax Report)" open={isOpen} onClose={onClose} maxWidth="max-w-[42rem]">
      <div className="bg-gray-50/50 p-8 flex flex-col gap-6">
        
        {/* Header Branding */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="p-3 bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-200">
              <TbReceiptTax size={32} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800 tracking-tight">รายงานภาษีซื้อประจำงวด</h3>
              <p className="text-xs font-semibold text-gray-500 mt-0.5 italic">ระบุเงื่อนไขเพื่อส่งออกรายงานภาษีซื้อแยกตามสาขาและเจ้าหนี้</p>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Date Range Block */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-2 text-indigo-600">
              <TbCalendarSearch size={18} />
              <span className="text-xs font-semibold uppercase tracking-wider">ช่วงวันที่ (Date Range)</span>
            </div>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>ตั้งแต่วันที่</label>
                <input 
                  type="date" 
                  value={filter.date_from} 
                  onChange={e => setFilter(p => ({ ...p, date_from: e.target.value }))}
                  className={inputClass} 
                />
              </div>
              <div>
                <label className={labelClass}>ถึงวันที่</label>
                <input 
                  type="date" 
                  value={filter.date_to} 
                  onChange={e => setFilter(p => ({ ...p, date_to: e.target.value }))}
                  className={inputClass} 
                />
              </div>
            </div>
          </div>

          {/* Logistics Block */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-2 text-blue-600">
              <TbFilter size={18} />
              <span className="text-xs font-semibold uppercase tracking-wider">เงื่อนไขการกรอง (Filters)</span>
            </div>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>สาขา (Branch)</label>
                <select 
                  value={filter.branch_id}
                  onChange={e => setFilter(p => ({ ...p, branch_id: Number(e.target.value) }))}
                  className={inputClass}
                >
                  <option value={0}>ทั้งหมด (All Branches)</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.branch_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>เจ้าหนี้ (Supplier)</label>
                <select 
                  value={filter.creditor_code}
                  onChange={e => setFilter(p => ({ ...p, creditor_code: e.target.value }))}
                  className={inputClass}
                >
                  <option value="">ทั้งหมด (All Suppliers)</option>
                  {creditors.map(c => (
                    <option key={c.creditor_code} value={c.creditor_code}>{c.creditor_name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Sorting & Options */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-4 text-emerald-600 border-b border-gray-50 pb-2">
            <TbSortAscending size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">รูปแบบและการจัดเรียง (Options)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className={labelClass}>การจัดเรียงข้อมูล</label>
              <select 
                value={filter.sort_by}
                onChange={e => setFilter(p => ({ ...p, sort_by: e.target.value as any }))}
                className={inputClass}
              >
                <option value="tax_invoice_date">วันที่ใบกำกับภาษี</option>
                <option value="tax_receive_date">วันที่ได้รับใบกำกับ</option>
                <option value="tax_invoice_no">เลขที่ใบกำกับภาษี</option>
                <option value="creditor_code">รหัสเจ้าหนี้</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>ประเภทรายงาน</label>
              <select 
                value={filter.report_type}
                onChange={e => setFilter(p => ({ ...p, report_type: e.target.value as any }))}
                className={inputClass}
              >
                <option value="all">รวมทุกประเภท</option>
                <option value="vehicle">เฉพาะรถยนต์</option>
                <option value="creditor_other">เจ้าหนี้อื่น/อุปกรณ์ตกแต่ง</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>ประเภทภาษี</label>
              <select 
                value={filter.tax_type}
                onChange={e => setFilter(p => ({ ...p, tax_type: e.target.value as any }))}
                className={inputClass}
              >
                <option value="all">ทั้งหมด</option>
                <option value="normal">ภาษีปกติ</option>
                <option value="additional">ภาษีเพิ่ม/ลด (DN/CN)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all active:scale-95 shadow-sm"
          >
            ยกเลิก
          </button>
          
          <div className="flex gap-3">
            <button 
              type="button"
              onClick={handlePreview}
              className="px-6 py-3 bg-white border border-indigo-200 text-indigo-700 rounded-xl text-sm font-semibold hover:bg-indigo-50 transition-all active:scale-95 flex items-center gap-2 shadow-sm"
            >
              <TbPrinter size={18} />
              ดูตัวอย่างรายงาน
            </button>
            <button 
              type="button"
              onClick={handleExport}
              className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-2 shadow-lg shadow-indigo-200 tracking-tight"
            >
              <TbDownload size={18} />
              ส่งออก Excel
            </button>
          </div>
        </div>

      </div>
    </Modal>
  );
};

export default PurchaseTaxReportModal;
