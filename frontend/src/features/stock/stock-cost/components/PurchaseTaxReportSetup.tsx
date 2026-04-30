import { useState } from 'react';
import { TbReceiptTax, TbDownload, TbPrinter, TbCalendarSearch, TbFilter, TbSortAscending, TbArrowLeft } from 'react-icons/tb';
import type { PurchaseTaxReportFilter } from '../types';

interface PurchaseTaxReportSetupProps {
  branches: any[];
  creditors: any[];
  onViewReport: (filters: PurchaseTaxReportFilter) => void;
  onBack: () => void;
}

const PurchaseTaxReportSetup = ({ branches, creditors, onViewReport, onBack }: PurchaseTaxReportSetupProps) => {
  const [filter, setFilter] = useState<PurchaseTaxReportFilter>({
    branch_id: 0,
    creditor_code: '',
    date_from: (new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]) || "",
    date_to: (new Date().toISOString().split('T')[0]) || "",
    sort_by: 'tax_invoice_date',
    tax_type: 'all',
    report_type: 'all',
  });

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white font-medium transition-all shadow-sm";
  const labelClass = "text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5 block ml-1";

  const handlePreview = () => {
    onViewReport(filter);
  };

  const handleExport = () => {
    onViewReport({ ...filter, autoExport: true } as any);
  };

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* 🚀 Header Branding */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-700" />
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100">
              <TbReceiptTax size={40} />
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-gray-800 tracking-tight">รายงานภาษีซื้อประจำงวด (Purchase Tax Report)</h3>
              <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-wider">ระบุเงื่อนไขเพื่อส่งออกรายงานภาษีซื้อแยกตามสาขาและเจ้าหนี้</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:bg-gray-100 hover:text-gray-600 transition-all active:scale-95 border border-gray-100"
          >
             <TbArrowLeft size={24} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 📅 Date Range Block */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-indigo-600 border-b border-gray-50 pb-4">
            <div className="p-2 bg-indigo-50 rounded-lg">
              <TbCalendarSearch size={22} />
            </div>
            <span className="text-sm font-semibold uppercase tracking-[0.2em]">ช่วงวันที่ (Date Range)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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

        {/* 🔍 Logistics Block */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-blue-600 border-b border-gray-50 pb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <TbFilter size={22} />
            </div>
            <span className="text-sm font-semibold uppercase tracking-[0.2em]">เงื่อนไขการกรอง (Filters)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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

      {/* ⚙️ Sorting & Options */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3 text-emerald-600 border-b border-gray-50 pb-4 mb-6">
          <div className="p-2 bg-emerald-50 rounded-lg">
            <TbSortAscending size={22} />
          </div>
          <span className="text-sm font-semibold uppercase tracking-[0.2em]">รูปแบบและการจัดเรียง (Options)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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

      {/* ✅ Action Footer */}
      <div className="flex items-center justify-end gap-4">
        <button 
          onClick={onBack}
          className="px-8 py-3.5 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all active:scale-95 shadow-sm bg-white"
        >
          ยกเลิก
        </button>
        <div className="flex gap-3">
          <button 
            onClick={handlePreview}
            className="px-8 py-3.5 bg-white border border-indigo-200 text-indigo-700 rounded-2xl text-sm font-semibold hover:bg-indigo-50 transition-all active:scale-95 flex items-center gap-2 shadow-sm"
          >
            <TbPrinter size={20} />
            ดูตัวอย่างรายงาน
          </button>
          <button 
            onClick={handleExport}
            className="px-10 py-3.5 bg-indigo-600 text-white rounded-2xl text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-2 shadow-xl shadow-indigo-100 tracking-tight"
          >
            <TbDownload size={20} />
            ส่งออก Excel
          </button>
        </div>
      </div>
    </div>
  );
};

export default PurchaseTaxReportSetup;
