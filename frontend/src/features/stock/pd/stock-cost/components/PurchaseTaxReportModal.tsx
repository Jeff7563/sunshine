import { useState } from 'react';
import { Modal } from '../../../components';
import { TbReceiptTax, TbDownload, TbPrinter, TbCalendarSearch, TbFilter, TbSortAscending } from 'react-icons/tb';
import type { PurchaseTaxReportFilter } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface PurchaseTaxReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  branches: Record<string, any>[];
  creditors: Record<string, any>[];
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

  const inputClass = "w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all shadow-sm";
  const labelClass = "text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block px-1";

  const handlePreview = () => {
    onViewReport(filter);
  };

  const handleExport = () => {
    onViewReport({ ...filter, autoExport: true } as PurchaseTaxReportFilter);
  };

  return (
    <Modal 
      title="รายงานภาษีซื้อ (Purchase Tax Report)" 
      open={isOpen} 
      onClose={onClose} 
      maxWidth="max-w-[44rem]"
      icon={<TbReceiptTax size={24} />}
    >
      <div className="bg-gray-50/50 p-10 flex flex-col gap-8">

        {/* Header Branding - V4 Style */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 flex items-center gap-6">
            <div className="p-4 bg-primary-500 text-white rounded-2xl shadow-xl shadow-primary-200 border border-primary-400">
              <TbReceiptTax size={40} />
            </div>
            <div>
              <SectionTitle as="h3" className="text-2xl font-bold text-gray-900 tracking-tight">รายงานภาษีซื้อระบุช่วงเวลา</SectionTitle>
              <BodyText as="p" className="text-sm font-medium text-gray-400 mt-1 uppercase tracking-widest opacity-80 leading-none italic">Detailed Purchase Tax Record Analysis</BodyText>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Date Range Block */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-5">
            <div className="flex items-center gap-3 mb-2 text-primary-500">
              <div className="p-2 bg-primary-50 rounded-lg">
                <TbCalendarSearch size={20} />
              </div>
              <BodyText as="span" className="text-[11px] font-medium uppercase tracking-[0.2em]">ระบุช่วงเวลา (Date Range)</BodyText>
            </div>
            <div className="space-y-4">
              <div>
                <BodyText as="label" className={labelClass}>จากวันที่ (Start Date)</BodyText>
                <input 
                  type="date" 
                  value={filter.date_from} 
                  onChange={e => setFilter(p => ({ ...p, date_from: e.target.value }))}
                  className={inputClass} 
                />
              </div>
              <div>
                <BodyText as="label" className={labelClass}>ถึงวันที่ (End Date)</BodyText>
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
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-5">
            <div className="flex items-center gap-3 mb-2 text-blue-500">
              <div className="p-2 bg-blue-50 rounded-lg">
                <TbFilter size={20} />
              </div>
              <BodyText as="span" className="text-[11px] font-medium uppercase tracking-[0.2em]">เงื่อนไขเพิ่มเติม (Filters)</BodyText>
            </div>
            <div className="space-y-4">
              <div>
                <BodyText as="label" className={labelClass}>เลือกสาขา (Branch)</BodyText>
                <select 
                  value={filter.branch_id}
                  onChange={e => setFilter(p => ({ ...p, branch_id: Number(e.target.value) }))}
                  className={inputClass}
                >
                  <option value={0}>แสดงทุกสาขา (All Branches)</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.branch_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <BodyText as="label" className={labelClass}>เลือกเจ้าหนี้ (Supplier)</BodyText>
                <select 
                  value={filter.creditor_code}
                  onChange={e => setFilter(p => ({ ...p, creditor_code: e.target.value }))}
                  className={inputClass}
                >
                  <option value="">เลือกเจ้าหนี้ทั้งหมด (All Suppliers)</option>
                  {creditors.map(c => (
                    <option key={c.creditor_code} value={c.creditor_code}>{c.creditor_name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Sorting & Options */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6 text-primary-500 border-b border-gray-50 pb-4">
            <div className="p-2 bg-primary-50 rounded-lg">
              <TbSortAscending size={20} />
            </div>
            <BodyText as="span" className="text-[11px] font-medium uppercase tracking-[0.2em]">การเรียงลำดับและประเภท (Options)</BodyText>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <BodyText as="label" className={labelClass}>เรียงข้อมูลตาม</BodyText>
              <select 
                value={filter.sort_by}
                onChange={e => setFilter(p => ({ ...p, sort_by: e.target.value as PurchaseTaxReportFilter['sort_by'] }))}
                className={inputClass}
              >
                <option value="tax_invoice_date">วันที่ใบกำกับภาษี</option>
                <option value="tax_receive_date">วันที่รับใบกำกับ</option>
                <option value="tax_invoice_no">เลขที่ใบกำกับภาษี</option>
                <option value="creditor_code">รหัสเจ้าหนี้</option>
              </select>
            </div>
            <div>
              <BodyText as="label" className={labelClass}>ประเภทรายงาน</BodyText>
              <select 
                value={filter.report_type}
                onChange={e => setFilter(p => ({ ...p, report_type: e.target.value as PurchaseTaxReportFilter['report_type'] }))}
                className={inputClass}
              >
                <option value="all">แสดงทั้งหมด</option>
                <option value="vehicle">ภาษีซื้อรถยนต์</option>
                <option value="creditor_other">ภาษีซื้อทั่วไป/ค่าใช้จ่าย</option>
              </select>
            </div>
            <div>
              <BodyText as="label" className={labelClass}>รูปแบบภาษี</BodyText>
              <select 
                value={filter.tax_type}
                onChange={e => setFilter(p => ({ ...p, tax_type: e.target.value as PurchaseTaxReportFilter['tax_type'] }))}
                className={inputClass}
              >
                <option value="all">ทั้งหมด</option>
                <option value="normal">รายการปกติ</option>
                <option value="additional">รายการเพิ่ม/ลด (DN/CN)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Action Buttons - V4 Style */}
        <div className="flex items-center justify-between gap-6 pt-4">
          <button 
            type="button"
            onClick={onClose}
            className="px-8 py-3.5 text-sm font-bold text-gray-400 hover:text-gray-800 transition-all active:scale-95"
          >
            ปิดหน้าต่าง
          </button>

          <div className="flex gap-4">
            <button 
              type="button"
              onClick={handlePreview}
              className="px-8 py-3.5 bg-white border-2 border-primary-200 text-primary-600 rounded-2xl text-sm font-bold hover:bg-primary-50 transition-all flex items-center gap-2.5 shadow-sm active:scale-95"
            >
              <TbPrinter size={20} />
              พิมพ์ตัวอย่างรายงาน
            </button>
            <button 
              type="button"
              onClick={handleExport}
              className="px-10 py-3.5 bg-primary-500 text-white rounded-2xl text-sm font-bold hover:bg-primary-600 transition-all flex items-center gap-2.5 shadow-xl shadow-primary-200/50 border border-primary-400 active:scale-95"
            >
              <TbDownload size={20} />
              ส่งออกไฟล์ Excel
            </button>
          </div>
        </div>

      </div>
    </Modal>
  );
};

export default PurchaseTaxReportModal;
