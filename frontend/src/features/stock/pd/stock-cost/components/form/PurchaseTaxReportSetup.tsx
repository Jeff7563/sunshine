import { useState } from 'react';
import { TbReceiptTax, TbDownload, TbPrinter, TbCalendarSearch, TbFilter, TbSortAscending, TbArrowLeft } from 'react-icons/tb';
import type { PurchaseTaxReportFilter } from '@/regionAPI/st/st_stock_cost/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface PurchaseTaxReportSetupProps {
  branches: Record<string, any>[];
  creditors: Record<string, any>[];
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
    onViewReport({ ...filter, autoExport: true });
  };

  return (
    <div className="flex flex-col gap-6    pb-20">
      {/* ?? Header Branding */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2  transition-transform " />
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100">
              <TbReceiptTax size={40} />
            </div>
            <div>
              <SectionTitle as="h3" className="text-2xl font-semibold text-gray-800 tracking-tight">ตั้งค่ารายงานภาษีซื้อ</SectionTitle>
              <BodyText as="p" className="text-sm font-medium text-gray-400 mt-1 uppercase tracking-wider">เลือกเงื่อนไขเพื่อออกรายงานภาษีซื้อตามรอบบัญชี</BodyText>
            </div>
          </div>
          <button
            onClick={onBack}
            className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:bg-gray-100 hover:text-gray-600 transition-all  border border-gray-100"
          >
             <TbArrowLeft size={24} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ?? Date Range Block */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-indigo-600 border-b border-gray-50 pb-4">
            <div className="p-2 bg-indigo-50 rounded-lg">
              <TbCalendarSearch size={22} />
            </div>
            <BodyText as="span" className="text-sm font-medium uppercase tracking-[0.2em]">ช่วงวันที่</BodyText>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <BodyText as="label" className={labelClass} htmlFor="date_from">เริ่มต้นตั้งแต่วันที่</BodyText>
              <input 
                id="date_from"
                type="date" 
                value={filter.date_from} 
                onChange={e => setFilter(p => ({ ...p, date_from: e.target.value }))}
                className={inputClass} 
              />
            </div>
            <div>
              <BodyText as="label" className={labelClass} htmlFor="date_to">จนถึงวันที่</BodyText>
              <input 
                id="date_to"
                type="date" 
                value={filter.date_to} 
                onChange={e => setFilter(p => ({ ...p, date_to: e.target.value }))}
                className={inputClass} 
              />
            </div>
          </div>
        </div>

        {/* ?? Logistics Block */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-blue-600 border-b border-gray-50 pb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <TbFilter size={22} />
            </div>
            <BodyText as="span" className="text-sm font-medium uppercase tracking-[0.2em]">ตัวกรองข้อมูล</BodyText>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <BodyText as="label" className={labelClass} htmlFor="branch_id">สาขา</BodyText>
              <select 
                id="branch_id"
                value={filter.branch_id}
                onChange={e => setFilter(p => ({ ...p, branch_id: Number(e.target.value) }))}
                className={inputClass}
              >
                <option value={0}>ทุกสาขา</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.branch_name}</option>
                ))}
              </select>
            </div>
            <div>
              <BodyText as="label" className={labelClass} htmlFor="creditor_code">ผู้จำหน่าย</BodyText>
              <select 
                id="creditor_code"
                value={filter.creditor_code}
                onChange={e => setFilter(p => ({ ...p, creditor_code: e.target.value }))}
                className={inputClass}
              >
                <option value="">ทุกผู้จำหน่าย</option>
                {creditors.map(c => (
                  <option key={c.creditor_code} value={c.creditor_code}>{c.creditor_name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ?? Sorting & Options */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3 text-primary-600 border-b border-gray-50 pb-4 mb-6">
          <div className="p-2 bg-primary-50 rounded-lg">
            <TbSortAscending size={22} />
          </div>
          <BodyText as="span" className="text-sm font-medium uppercase tracking-[0.2em]">ตัวเลือกรายงาน</BodyText>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <BodyText as="label" className={labelClass} htmlFor="sort_by">เรียงลำดับตาม</BodyText>
            <select 
              id="sort_by"
              value={filter.sort_by}
              onChange={e => setFilter(p => ({ ...p, sort_by: e.target.value as PurchaseTaxReportFilter['sort_by'] }))}
              className={inputClass}
            >
              <option value="tax_invoice_date">วันที่ในใบกำกับภาษี</option>
              <option value="tax_receive_date">วันที่ได้รับใบกำกับ</option>
              <option value="tax_invoice_no">เลขที่ใบกำกับภาษี</option>
              <option value="creditor_code">รหัสผู้จำหน่าย</option>
            </select>
          </div>
          <div>
            <BodyText as="label" className={labelClass} htmlFor="report_type">ประเภทรายงาน</BodyText>
            <select 
              id="report_type"
              value={filter.report_type}
              onChange={e => setFilter(p => ({ ...p, report_type: e.target.value as PurchaseTaxReportFilter['report_type'] }))}
              className={inputClass}
            >
              <option value="all">แสดงทั้งหมด</option>
              <option value="vehicle">สต็อกรถจักรยานยนต์</option>
              <option value="creditor_other">ค่าใช้จ่าย/อุปกรณ์อื่นๆ</option>
            </select>
          </div>
          <div>
            <BodyText as="label" className={labelClass} htmlFor="tax_type">ลักษณะภาษี</BodyText>
            <select 
              id="tax_type"
              value={filter.tax_type}
              onChange={e => setFilter(p => ({ ...p, tax_type: e.target.value as PurchaseTaxReportFilter['tax_type'] }))}
              className={inputClass}
            >
              <option value="all">ทั้งหมด</option>
              <option value="normal">ภาษีซื้อปกติ</option>
              <option value="additional">เพิ่ม/ลด (DN/CN)</option>
            </select>
          </div>
        </div>
      </div>

      {/* ? Action Footer */}
      <div className="flex items-center justify-end gap-4">
        <button 
          onClick={onBack}
          className="px-8 py-3.5 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all  shadow-sm bg-white"
        >
          ยกเลิก
        </button>
        <div className="flex gap-3">
          <button 
            onClick={handlePreview}
            className="px-8 py-3.5 bg-white border border-indigo-200 text-indigo-700 rounded-2xl text-sm font-semibold hover:bg-indigo-50 transition-all  flex items-center gap-2 shadow-sm"
          >
            <TbPrinter size={20} />
            แสดงตัวอย่างรายงาน
          </button>
          <button 
            onClick={handleExport}
            className="px-10 py-3.5 bg-indigo-600 text-white rounded-2xl text-sm font-semibold hover:bg-indigo-700 transition-all  flex items-center gap-2 shadow-xl shadow-indigo-100 tracking-tight"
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
