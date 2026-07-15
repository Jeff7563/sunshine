import { SectionTitle } from '@/components';
import React, { useState } from 'react';
import { DepositReceipt } from '@/regionAPI/sl/sl_sales_deposit_receipt/hooks/useDepositReceiptForm';
import { useCtmCustomers } from '@/regionAPI/ctm';
import { useOgBranch } from '@/regionAPI/og';
import { DepositPartsTable } from './DepositPartsTable';
import { TbFileInvoice, TbUser, TbCashBanknote, TbReceiptTax } from 'react-icons/tb';
import DatePicker from '@/components/forms/DatePicker';
import LookupField from '@/components/forms/LookupField';
import LookupModal, {  } from '@/components/forms/LookupModal';

interface DepositReceiptFormProps {
  data: DepositReceipt;
  onChange: (field: keyof DepositReceipt, value: any) => void;
  activeTab?: string;
}

export const DepositReceiptForm: React.FC<DepositReceiptFormProps> = ({ data, onChange, activeTab }) => {
  const [isCustomerLookupOpen, setIsCustomerLookupOpen] = useState(false);
  const [isBranchLookupOpen, setIsBranchLookupOpen] = useState(false);
  
  const { data: customers } = useCtmCustomers();
  const { data: branches } = useOgBranch();
  
  const customerColumns = [
    { key: 'customer_code', label: 'รหัสลูกค้า', width: '30%' },
    { key: 'customer_name', label: 'ชื่อ-นามสกุล', width: '40%' },
    { key: 'phone', label: 'เบอร์โทรศัพท์', width: '30%' },
  ];

  const branchColumns = [
    { key: 'branch_code', label: 'รหัสสาขา', width: '40%' },
    { key: 'branch_name', label: 'ชื่อสาขา', width: '60%' },
  ];
  
  const handleTaxSystemChange = (system: 'vat' | 'no_vat') => {
    onChange('tax_system', system);
    if (system === 'no_vat') {
      onChange('tax_rate', 0);
      onChange('vat_amount', 0);
      onChange('total_amount', data.amount_before_tax);
    } else {
      onChange('tax_rate', 7);
      const vat = (data.amount_before_tax * 7) / 100;
      onChange('vat_amount', vat);
      onChange('total_amount', data.amount_before_tax + vat);
    }
  };

  const handleAmountBeforeTaxChange = (amount: number) => {
    onChange('amount_before_tax', amount);
    if (data.tax_system === 'vat') {
      const vat = (amount * data.tax_rate) / 100;
      onChange('vat_amount', vat);
      onChange('total_amount', amount + vat);
    } else {
      onChange('total_amount', amount);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Section 1: ข้อมูลอ้างอิงและลูกค้า ── */}
      {(!activeTab || activeTab === 'reference_and_customer') && (
        <section className="py-6 border-b border-slate-100 last:border-0 first:pt-0">
          <div className="flex items-center gap-2 mb-6">
            <TbUser className="text-blue-600" size={20} />
            <SectionTitle className="font-bold text-gray-800 text-base">ข้อมูลอ้างอิงและลูกค้า</SectionTitle>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Row 1 */}
            <div>
              <LookupField 
                label="รหัสสาขา"
                value={data.branch_code}
                onClick={() => setIsBranchLookupOpen(true)}
                placeholder="ค้นหารหัสสาขา..."
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">วันที่รับเงินมัดจำจากลูกหนี้</label>
              <DatePicker 
                value={data.deposit_date}
                onChange={(val) => onChange('deposit_date', val)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">เลขที่ใบมัดจำ</label>
              <input 
                type="text" 
                value={data.deposit_doc_no}
                onChange={e => onChange('deposit_doc_no', e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm font-normal text-gray-700"
                readOnly
              />
            </div>

            {/* Row 2 */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">ประเภทการขาย</label>
              <select
                value={data.sales_type}
                onChange={e => onChange('sales_type', e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors appearance-none"
              >
                <option value="เงินสด">เงินสด</option>
                <option value="จัดไฟแนนซ์">จัดไฟแนนซ์</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">เลขที่สัญญา</label>
              <input 
                type="text" 
                value={data.contract_no}
                onChange={e => onChange('contract_no', e.target.value)}
                placeholder="ระบุเลขที่สัญญา (ถ้ามี)"
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              />
            </div>
            <div className="hidden lg:block"></div> {/* Spacer */}

            {/* Row 3 */}
            <div>
              <LookupField
                label="รหัสลูกค้า"
                value={data.customer_code}
                onChange={(val: string | number) => onChange('customer_code', String(val))}
                onClick={() => setIsCustomerLookupOpen(true)}
                placeholder="พิมพ์ค้นหารหัสลูกค้า..."
                options={customers.map((c) => ({
                  value: c.customerCode,
                  label: `${c.customerCode} - ${c.fullName || `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`.trim()}`,
                }))}
                required
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">ชื่อ-นามสกุลลูกค้า</label>
              <input 
                type="text" 
                value={data.customer_name}
                onChange={e => onChange('customer_name', e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              />
            </div>
          </div>
        </section>
      )}

      {/* ── Section 2: ประเภทการรับมัดจำ ── */}
      {(!activeTab || activeTab === 'deposit_type') && (
        <section className="py-6 border-b border-slate-100 last:border-0">
          <label className="flex text-sm font-medium text-gray-800 mb-4 items-center gap-2">
            <TbCashBanknote className="text-primary-500" size={20} /> รับชำระค่ามัดจำประเภท:
          </label>
          <div className="flex flex-wrap gap-3">
            {[
              { id: 'spare_parts', label: 'อะไหล่' },
              { id: 'repair', label: 'ค่าซ่อม' },
              { id: 'license_plate', label: 'จองเลขทะเบียน' },
              { id: 'daily', label: 'รายวัน' },
            ].map(type => (
              <button
                type="button"
                key={type.id}
                onClick={() => onChange('deposit_category', type.id)}
                className={`px-5 py-3 rounded-2xl border-2 font-semibold text-sm transition-all flex-1 min-w-[120px] ${
                  data.deposit_category === type.id
                    ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-primary-300 hover:bg-primary-50/30'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>

          {/* ถ้าเลือก 'อะไหล่' ให้แสดงตารางรายการอะไหล่ */}
          {data.deposit_category === 'spare_parts' && (
            <div className="mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
              <DepositPartsTable 
                parts={data.parts} 
                onChange={(newParts) => onChange('parts', newParts)} 
              />
            </div>
          )}
        </section>
      )}

      {/* ── Section 3: ข้อมูลภาษีและยอดเงิน ── */}
      {(!activeTab || activeTab === 'tax_and_amount') && (
        <section className="py-6 border-b border-slate-100 last:border-0">
          <div className="flex items-center gap-2 mb-6">
            <TbReceiptTax className="text-primary-600" size={20} />
            <SectionTitle className="font-bold text-gray-800 text-base">รายละเอียดภาษีและยอดเงิน</SectionTitle>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left: VAT Settings & Amount */}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">ภาษี</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="tax_system" 
                      checked={data.tax_system === 'vat'}
                      onChange={() => handleTaxSystemChange('vat')}
                      className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700">มี VAT (7%)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="tax_system" 
                      checked={data.tax_system === 'no_vat'}
                      onChange={() => handleTaxSystemChange('no_vat')}
                      className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700">ไม่มี VAT</span>
                  </label>
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-600">มูลค่าก่อนภาษี (บาท)</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={data.amount_before_tax || ''}
                    onChange={e => {
                      const val = e.target.value.replace(/[^0-9.]/g, '');
                      handleAmountBeforeTaxChange(Number(val));
                    }}
                    className="w-40 px-3 py-2 border border-gray-200 rounded-xl text-right font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 focus:bg-white"
                  />
                </div>
                <div className="flex items-center justify-between opacity-80">
                  <label className="text-sm font-medium text-gray-500">ภาษีมูลค่าเพิ่ม ({data.tax_rate}%)</label>
                  <div className="w-40 px-3 py-2 text-right font-mono text-sm bg-gray-100 rounded-xl text-gray-600 border border-transparent">
                    {data.vat_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                  <label className="text-base font-medium text-gray-800">มูลค่ารวมภาษีสุทธิ</label>
                  <div className="w-40 px-3 py-2 text-right font-mono text-lg font-bold bg-primary-50 text-primary-700 rounded-xl border border-primary-100">
                    {data.total_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Docs & References */}
            <div className="space-y-5 lg:border-l lg:border-gray-100 lg:pl-8">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">เลขที่ใบกำกับภาษี</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <TbFileInvoice className="text-gray-400" />
                    </div>
                    <input 
                      type="text" 
                      value={data.tax_invoice_no}
                      onChange={e => onChange('tax_invoice_no', e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">วันที่ใบกำกับภาษี</label>
                  <DatePicker 
                    value={data.tax_invoice_date}
                    onChange={(val) => onChange('tax_invoice_date', val)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">อ้างอิงเลขที่ใบเสร็จ</label>
                  <input 
                    type="text" 
                    value={data.ref_receipt_no}
                    onChange={e => onChange('ref_receipt_no', e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">วันที่รับเงิน</label>
                  <DatePicker 
                    value={data.receipt_date}
                    onChange={(val) => onChange('receipt_date', val)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">หมายเหตุ</label>
                <textarea 
                  value={data.remarks}
                  onChange={e => onChange('remarks', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-colors resize-none"
                ></textarea>
              </div>
            </div>

          </div>
        </section>
      )}

      <LookupModal 
        open={isCustomerLookupOpen}
        title="ค้นหาข้อมูลลูกค้า"
        columns={customerColumns}
        data={customers.map(c => ({
          ...c,
          customer_name: `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`
        }))}
        onClose={() => setIsCustomerLookupOpen(false)}
        onSelect={(row) => {
          onChange('customer_code', row.customer_code);
          onChange('customer_name', row.customer_name);
          setIsCustomerLookupOpen(false);
        }}
      />

      <LookupModal 
        open={isBranchLookupOpen}
        title="ค้นหาข้อมูลสาขา"
        columns={branchColumns}
        data={branches.map((b: any) => ({ ...b, branch_code: b.branch_code ?? `BR-${b.branch_id}` }))}
        onClose={() => setIsBranchLookupOpen(false)}
        onSelect={(row) => {
          onChange('branch_code', row.branch_code);
          setIsBranchLookupOpen(false);
        }}
      />
    </div>
  );
};
