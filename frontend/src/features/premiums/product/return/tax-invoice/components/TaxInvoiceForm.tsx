/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกใบกำกับภาษี (Tax Invoice Form Fields)
 * ปรับปรุง UI ตามมาตรฐาน LookupField V4
 */
import React from 'react';
import { TbUser, TbFileText, TbTruck, TbCash, TbPercentage, TbFileInvoice } from 'react-icons/tb';
import { FormCard, FormSection, FormField } from '@/components/forms/FormLayout';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import { TaxInvoiceForm as TaxInvoiceFormType } from '../types';

interface TaxInvoiceFormProps {
  form: TaxInvoiceFormType;
  setForm: (value: Partial<TaxInvoiceFormType>) => void;
  onLookupWarehouse: () => void;
  onLookupCustomer: () => void;
  readOnly?: boolean;
}

const TaxInvoiceFormComponent: React.FC<TaxInvoiceFormProps> = ({
  form,
  setForm,
  onLookupWarehouse,
  onLookupCustomer,
  readOnly = false,
}) => {
  const handleFieldChange = (field: keyof TaxInvoiceFormType, value: any) => {
    setForm({ [field]: value });
  };

  const standardInputClass = "w-full px-4 py-2.5 text-sm font-bold bg-transparent outline-none";

  return (
    <FormCard
      icon={TbFileInvoice}
      title="บันทึกใบกำกับภาษี (ตัดสต็อก)"
      subtitle="จัดการข้อมูลใบกำกับภาษี ข้อมูลการชำระ และข้อมูลลูกค้าครบวงจรในหน้าเดียว"
      className="max-w-full"
    >
      {/* ─── รายละเอียดการขาย ─────────────────────────────────────────────── */}
      <FormSection title="รายละเอียดการขาย" showDivider={false} cols={4}>
        <FormField label="สาขาที่ขาย" required>
          <LookupField
            hideLabel
            value={form.sellingBranch}
            placeholder="เลือกสาขา..."
            onClick={onLookupWarehouse}
            readOnly
            customClass={standardInputClass}
          />
        </FormField>

        <FormField label="วันที่ใบกำกับ" required>
          <div className="space-y-1">
            <InputField
              type="date"
              value={form.invoiceDate}
              onChange={(e) => handleFieldChange('invoiceDate', e.target.value)}
              readOnly={readOnly}
              className="font-normal"
            />
            <p className="text-[10px] text-primary-600 font-bold italic leading-none">** ใช้อ้างอิงในระบบลูกหนี้ **</p>
          </div>
        </FormField>

        <FormField label="พนักงานขาย">
          <LookupField
            hideLabel
            value={form.salesPerson}
            onChange={(e) => handleFieldChange('salesPerson', e.target.value)}
            placeholder="ระบุชื่อพนักงาน..."
            onClick={() => {}}
            readOnly={false}
            customClass={standardInputClass}
          />
        </FormField>

        <FormField label="เลขที่ใบกำกับ" required>
          <LookupField
            hideLabel
            value={form.invoiceNo}
            onChange={(e) => handleFieldChange('invoiceNo', e.target.value)}
            placeholder="ระบุเลขที่ใบกำกับ..."
            onClick={() => {}}
            readOnly={false}
            customClass={`${standardInputClass} text-primary-600`}
          />
        </FormField>

        <FormField label="เลขใบกำกับ เลขที่ใบเบิก">
          <LookupField
            hideLabel
            value={form.withdrawalNo}
            onChange={(e) => handleFieldChange('withdrawalNo', e.target.value)}
            placeholder="ระบุเลขที่ใบเบิก..."
            onClick={() => {}}
            readOnly={false}
            customClass={standardInputClass}
          />
        </FormField>

        <FormField label="อัตราภาษี">
          <div className="relative">
            <InputField
              type="number"
              value={form.taxRate}
              onChange={(e) => handleFieldChange('taxRate', parseFloat(e.target.value))}
              readOnly={readOnly}
              className="font-normal pr-10"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
          </div>
        </FormField>

        <FormField label="หมายเลขถังรถ">
          <LookupField
            hideLabel
            value={form.chassisNumber}
            onChange={(e) => handleFieldChange('chassisNumber', e.target.value)}
            placeholder="Chassis Number..."
            onClick={() => {}}
            readOnly={false}
            customClass={standardInputClass}
          />
        </FormField>

        <FormField label="คำอธิบายรายการ">
          <InputField
            value={form.itemDescription}
            onChange={(e) => handleFieldChange('itemDescription', e.target.value)}
            placeholder="รายละเอียดรายการ..."
            readOnly={readOnly}
            className="font-normal"
          />
        </FormField>
      </FormSection>

      {/* ─── ข้อมูลลูกค้า ────────────────────────────────────────────────── */}
      <FormSection title="ข้อมูลลูกค้า" cols={4}>
        <FormField label="รหัสลูกค้า" required colSpan={2}>
          <div className="flex gap-2">
            <div className="w-[30%]">
              <LookupField
                hideLabel
                value={form.customerCode}
                placeholder="รหัส"
                onClick={onLookupCustomer}
                readOnly
                customClass={standardInputClass}
              />
            </div>
            <div className="w-[70%]">
              <InputField
                readOnly
                value={form.customerName ? `${form.customerName} (L:${form.salesLevel})` : ''}
                placeholder="ชื่อ-นามสกุลลูกค้า"
                className="font-normal bg-slate-50 border-slate-200"
              />
            </div>
          </div>
        </FormField>

        <FormField label="เลขที่ใบเสร็จ">
          <LookupField
            hideLabel
            value={form.receiptNo}
            onChange={(e) => handleFieldChange('receiptNo', e.target.value)}
            placeholder="เลขที่ใบเสร็จ..."
            onClick={() => {}}
            readOnly={false}
            customClass={standardInputClass}
          />
        </FormField>

        <FormField label="วันครบดิว">
          <InputField
            type="date"
            value={form.dueDate}
            onChange={(e) => handleFieldChange('dueDate', e.target.value)}
            readOnly={readOnly}
            className="font-normal"
          />
        </FormField>

        <FormField label="อ้างถึงใบมัดจำ">
          <LookupField
            hideLabel
            value={form.referToDeposit}
            onChange={(e) => handleFieldChange('referToDeposit', e.target.value)}
            placeholder="อ้างถึงใบมัดจำ..."
            onClick={() => {}}
            readOnly={false}
            customClass={standardInputClass}
          />
        </FormField>

        <FormField label="จำนวนเงินมัดจำ (รวมภาษี)">
          <InputField
            type="number"
            value={form.depositAmount}
            onChange={(e) => handleFieldChange('depositAmount', parseFloat(e.target.value))}
            placeholder="0.00"
            readOnly={readOnly}
            className="font-normal text-blue-600"
          />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="% ส่วนลด">
            <InputField
              type="number"
              value={form.discountPercent}
              onChange={(e) => handleFieldChange('discountPercent', parseFloat(e.target.value))}
              icon={TbPercentage}
              readOnly={readOnly}
              className="font-normal"
            />
          </FormField>
          <FormField label="เครดิตวัน">
            <InputField
              type="number"
              value={form.creditDays}
              onChange={(e) => handleFieldChange('creditDays', parseInt(e.target.value))}
              readOnly={readOnly}
              className="font-normal"
            />
          </FormField>
        </div>

        <FormField label="ใบกำกับมัดจำ">
          <LookupField
            hideLabel
            value={form.depositInvoice}
            onChange={(e) => handleFieldChange('depositInvoice', e.target.value)}
            placeholder="เลขที่ใบกำกับมัดจำ..."
            onClick={() => {}}
            readOnly={false}
            customClass={standardInputClass}
          />
        </FormField>
      </FormSection>

      {/* ─── ข้อมูลเพิ่มเติม ──────────────────────────────────────────────── */}
      <FormSection title="ข้อมูลทางบัญชีและหมายเหตุ" cols={4}>
        <FormField label="ใบกำกับอ้างอิง AR">
          <InputField
            value={form.invoiceNoRefAR}
            onChange={(e) => handleFieldChange('invoiceNoRefAR', e.target.value)}
            placeholder="อ้างอิง AR..."
            readOnly={readOnly}
            className="font-normal"
          />
        </FormField>

        <FormField label="ประเภทการชำระ">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => handleFieldChange('paymentType', 'cash')}
              className={`py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${form.paymentType === 'cash' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
              disabled={readOnly}
            >
              เงินสด
            </button>
            <button
              type="button"
              onClick={() => handleFieldChange('paymentType', 'credit')}
              className={`py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${form.paymentType === 'credit' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
              disabled={readOnly}
            >
              เครดิต
            </button>
          </div>
        </FormField>

        <FormField label="ตัวเลือกภาษี">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => handleFieldChange('vatOption', 'include')}
              className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${form.vatOption === 'include' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
              disabled={readOnly}
            >
              รวม
            </button>
            <button
              type="button"
              onClick={() => handleFieldChange('vatOption', 'exclude')}
              className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${form.vatOption === 'exclude' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
              disabled={readOnly}
            >
              แยก
            </button>
          </div>
        </FormField>

        <FormField label="หมายเหตุ (ในรายการ)">
          <div className="space-y-2">
            <InputField
              value={form.remark}
              onChange={(e) => handleFieldChange('remark', e.target.value)}
              placeholder="ระบุหมายเหตุ..."
              readOnly={readOnly}
              className="font-normal"
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="discountItemsInBaht"
                checked={form.discountItemsInBaht}
                onChange={(e) => handleFieldChange('discountItemsInBaht', e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 transition-all cursor-pointer"
                disabled={readOnly}
              />
              <label htmlFor="discountItemsInBaht" className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider cursor-pointer select-none">
                ส่วนลดเป็นบาท
              </label>
            </div>
          </div>
        </FormField>
      </FormSection>

      {/* ─── หมายเหตุหัวเอกสาร (Moved from sidebar) ────────────────────────── */}
      <FormSection title="หมายเหตุหัวเอกสาร" cols={1}>
        <FormField label="ข้อมูลเพิ่มเติมที่จะแสดงในส่วนหัวของใบกำกับ">
          <textarea
            value={form.remarkHeader}
            onChange={(e) => handleFieldChange('remarkHeader', e.target.value)}
            className="w-full h-32 px-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-normal text-gray-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 transition-all resize-none shadow-inner"
            placeholder="ระบุข้อความเพื่อแสดงในหัวเอกสาร..."
            readOnly={readOnly}
          />
        </FormField>
      </FormSection>
    </FormCard>
  );
};

export default TaxInvoiceFormComponent;
