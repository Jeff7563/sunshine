import { TbFolder, TbCalendar } from 'react-icons/tb';
import { FormSection, FormField } from '@/components';
import React from 'react';
import type { StockCostFormData } from '../types';

interface CostInformationFormProps {
  formData: StockCostFormData;
  setFormData: React.Dispatch<React.SetStateAction<StockCostFormData>>;
  branches: Record<string, any>[];
  uiEmployees: Record<string, any>[];
  openReceiveModal: () => void;
  setBranchModalOpen: () => void;
  setEmployeeModalOpen: () => void;
  setCreditorModalOpen: () => void;
  dueDate: string;
  isReadOnly?: boolean;
  editingId?: number | null;
  userName?: string;
}

const DateInput = ({ value, onChange, disabled, placeholder = "วว/ดด/ปปปป", formatDisplayDate }: any) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleClick = () => {
    if (!disabled && inputRef.current) {
      try {
        if ('showPicker' in inputRef.current) {
          (inputRef.current as any).showPicker();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={formatDisplayDate(value)}
        readOnly
        onClick={handleClick}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 pr-10 rounded-xl border border-gray-200 hover:border-orange-500 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white cursor-pointer"
      />
      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
        <TbCalendar size={18} />
      </div>
      <input
        ref={inputRef}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute top-1/2 left-1/2 opacity-0 w-0 h-0 pointer-events-none"
        tabIndex={-1}
      />
    </div>
  );
};

const CostInformationForm = ({
  formData,
  setFormData,
  branches,
  uiEmployees,
  openReceiveModal,
  setBranchModalOpen,
  setEmployeeModalOpen,
  setCreditorModalOpen,
  dueDate,
  isReadOnly,
}: CostInformationFormProps) => {
  // Helper to find employee name
  const getEmployeeDisplay = (id?: string) => {
    if (!id) return '';
    const emp = uiEmployees?.find(e => e.employee_code === id);
    return emp ? `${id} - ${emp.display_name || emp.first_name + ' ' + emp.last_name}` : id;
  };
  
  // Helper to format date to DD/MM/YYYY
  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr || dateStr === '-') return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="relative z-10 space-y-8 bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
        {/* Section 1: ข้อมูลเอกสารหลัก */}
        <FormSection title="ข้อมูลเอกสารหลัก" showDivider={false} cols={3}>
            <FormField label="เลขที่ต้นทุน">
              <input
                type="text"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-xs font-semibold cursor-default select-none"
                value={formData.cost_code || 'ระบบรันอัตโนมัติ'}
                readOnly
              />
            </FormField>

            <FormField label="วันที่บันทึก" required>
              <DateInput
                value={formData.record_date || ''}
                onChange={(val: string) => setFormData(p => ({ ...p, record_date: val }))}
                disabled={isReadOnly}
                formatDisplayDate={formatDisplayDate}
              />
            </FormField>

            <FormField label="เลขใบรับสินค้า" required>
              <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={formData.receive_ref_no || ''}
                  placeholder="คลิกเพื่ออ้างอิงใบรับสินค้า..."
                  onClick={openReceiveModal}
                  className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
                />
                <button
                  type="button"
                  onClick={openReceiveModal}
                  className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors"
                >
                  <TbFolder size={20} />
                </button>
              </div>
            </FormField>

            <FormField label="บันทึกที่สาขา">
              <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={branches.find(b => b.id === formData.branch_id)?.branch_name || ''}
                  placeholder="เลือกสาขา..."
                  onClick={setBranchModalOpen}
                  className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
                />
                <button
                  type="button"
                  onClick={setBranchModalOpen}
                  className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors"
                >
                  <TbFolder size={20} />
                </button>
              </div>
            </FormField>

            <FormField label="เลขที่ใบส่งของ">
              <input
                type="text"
                value={formData.delivery_no || ''}
                onChange={(e) => setFormData(p => ({ ...p, delivery_no: e.target.value }))}
                placeholder="ระบุเลขที่ใบส่งของ..."
                disabled={isReadOnly}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white"
              />
            </FormField>

            <FormField label="วันที่ส่งของ">
              <DateInput
                value={formData.delivery_date || ''}
                onChange={(val: string) => setFormData(p => ({ ...p, delivery_date: val }))}
                disabled={isReadOnly}
                formatDisplayDate={formatDisplayDate}
              />
            </FormField>

            <FormField label="ผู้รับสินค้า">
              <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={getEmployeeDisplay(formData.receiver_id)}
                  placeholder="เลือกผู้รับสินค้า..."
                  onClick={setEmployeeModalOpen}
                  className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
                />
                <button
                  type="button"
                  onClick={setEmployeeModalOpen}
                  className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors"
                >
                  <TbFolder size={20} />
                </button>
              </div>
            </FormField>

            <FormField label="รหัสเจ้าหนี้ / ผู้จำหน่าย">
              <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={formData.supplier_id ? `${formData.supplier_id} | ${formData.creditor_name || ''}` : ''}
                  placeholder="เลือกเจ้าหนี้..."
                  onClick={setCreditorModalOpen}
                  className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
                />
                <button
                  type="button"
                  onClick={setCreditorModalOpen}
                  className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600 transition-colors"
                >
                  <TbFolder size={20} />
                </button>
              </div>
            </FormField>

            <FormField label="ประเภทการชำระ">
              <div className="flex p-1 bg-gray-50 rounded-2xl border border-gray-200 h-[42px]">
                {[
                  { id: 1, label: 'เงินสด' },
                  { id: 2, label: 'เงินเชื่อ' }
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    disabled={isReadOnly}
                    onClick={() => setFormData(p => ({ ...p, payment_type: type.id as 1 | 2 }))}
                    className={`flex-1 flex items-center justify-center text-xs font-bold transition-all rounded-xl ${formData.payment_type === type.id
                      ? 'bg-orange-500 text-white shadow-md'
                      : 'text-gray-400 hover:text-orange-500 hover:bg-orange-50/30'
                      } ${isReadOnly ? 'cursor-not-allowed opacity-70' : ''}`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </FormField>

            <FormField label="จำนวนวัน (วัน)">
              <input
                type="text"
                inputMode="numeric"
                value={formData.credit_days || 0}
                onChange={(e) => setFormData(p => ({ ...p, credit_days: Number(e.target.value.replace(/\D/g, '')) }))}
                disabled={isReadOnly || formData.payment_type === 1}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white"
              />
            </FormField>

            <FormField label="วันครบกำหนด">
              <div className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-xs font-semibold cursor-default select-none h-[42px] flex items-center">
                {dueDate ? formatDisplayDate(dueDate) : '-'}
              </div>
            </FormField>

            <FormField label="หมายเหตุเพิ่มเติม" colSpan={3}>
              <textarea 
                value={formData.note || ''} 
                onChange={(e) => setFormData(p => ({ ...p, note: e.target.value }))} 
                rows={2} 
                placeholder="ระบุข้อความ..."
                disabled={isReadOnly}
                className={`w-full px-4 py-3 rounded-2xl border border-gray-200 text-xs focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-semibold text-gray-900 transition-all shadow-sm resize-none min-h-[80px] bg-white ${isReadOnly ? 'cursor-not-allowed' : ''}`} 
              />
            </FormField>
          </FormSection>

          {/* Section 2: ข้อมูลภาษีซื้อ */}
          <FormSection title="ข้อมูลภาษีซื้อ" showDivider={true} cols={3}>
            <FormField label="เลขใบกำกับภาษี">
              <input
                type="text"
                value={formData.tax_invoice_no || ''}
                onChange={(e) => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))}
                disabled={isReadOnly}
                placeholder="ระบุเลขใบกำกับ..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white uppercase"
              />
            </FormField>

            <FormField label="อัตราภาษี (VAT %)">
              <div className="flex p-1 bg-gray-50 rounded-2xl border border-gray-200 h-[42px]">
                {[7, 0].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    disabled={isReadOnly}
                    onClick={() => setFormData(p => ({ ...p, vat_rate: rate }))}
                    className={`flex-1 flex items-center justify-center text-xs font-bold transition-all rounded-xl ${formData.vat_rate === rate
                      ? 'bg-orange-500 text-white shadow-md'
                      : 'text-gray-400 hover:text-orange-500 hover:bg-orange-50/30'
                      } ${isReadOnly ? 'cursor-not-allowed' : ''}`}
                  >
                    {rate === 7 ? 'VAT 7%' : 'Non-VAT (0%)'}
                  </button>
                ))}
              </div>
            </FormField>

            <FormField label="ผู้ออกใบกำกับภาษี">
              <input
                type="text"
                value={formData.invoice_issuer_name || ''}
                onChange={e => setFormData(p => ({ ...p, invoice_issuer_name: e.target.value }))}
                placeholder="ชื่อบริษัทผู้ออกใบกำกับ..."
                disabled={isReadOnly}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white"
              />
            </FormField>

            <FormField label="ลงวันที่ใบกำกับ">
              <DateInput
                value={formData.tax_invoice_date || ''}
                onChange={(val: string) => setFormData(p => ({ ...p, tax_invoice_date: val }))}
                disabled={isReadOnly}
                formatDisplayDate={formatDisplayDate}
              />
            </FormField>

            <FormField label="วันที่ได้รับจริง">
              <DateInput
                value={formData.tax_received_date || ''}
                onChange={(val: string) => setFormData(p => ({ ...p, tax_received_date: val }))}
                disabled={isReadOnly}
                formatDisplayDate={formatDisplayDate}
              />
            </FormField>

            <FormField label="สถานะเอกสาร">
              <div className="flex p-1 bg-gray-50 rounded-2xl border border-gray-200 h-[42px]">
                {[
                  { id: 'pending', label: 'รอดำเนินการ', activeColor: 'bg-orange-500' },
                  { id: 'recorded', label: 'บันทึกแล้ว', activeColor: 'bg-emerald-500' },
                  { id: 'cancelled', label: 'ยกเลิก', activeColor: 'bg-rose-500' }
                ].map((status) => (
                  <button
                    key={status.id}
                    type="button"
                    disabled={isReadOnly}
                    onClick={() => setFormData(p => ({ ...p, status: status.id as 'recorded' | 'pending' | 'cancelled' }))}
                    className={`flex-1 flex items-center justify-center text-[10px] sm:text-xs font-bold transition-all rounded-xl ${formData.status === status.id
                      ? `${status.activeColor} text-white shadow-md`
                      : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                      } ${isReadOnly ? 'cursor-not-allowed opacity-70' : ''}`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </FormField>

          </FormSection>
      </div>
    </div>
  );
};

export default CostInformationForm;
