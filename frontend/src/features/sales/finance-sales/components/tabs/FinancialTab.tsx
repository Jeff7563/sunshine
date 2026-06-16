import { SectionTitle } from '@/components';
import React, { useEffect } from 'react';
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import DatePicker from "@/components/forms/DatePicker";


export const FinancialTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  // Auto-calculate logic (mock simple calculations for VAT 7%)
  useEffect(() => {
    if (readOnly) return;
    const calculateVAT = (amountBeforeTax: string | number) => {
      const num = Number(amountBeforeTax) || 0;
      const vat = num * 0.07;
      const total = num + vat;
      return { vat: vat.toFixed(2), total: total.toFixed(2) };
    };

    // Calculate Price VAT
    if (formData.financePriceBeforeTax !== undefined) {
      const { vat, total } = calculateVAT(formData.financePriceBeforeTax);
      if (formData.financePriceTax !== vat) setField('financePriceTax', vat);
      if (formData.financePriceTotal !== total) setField('financePriceTotal', total);
    }

    // Calculate Down Payment VAT
    if (formData.downBeforeTax !== undefined) {
      const { vat, total } = calculateVAT(formData.downBeforeTax);
      if (formData.downTax !== vat) setField('downTax', vat);
      if (formData.downTotal !== total) setField('downTotal', total);
    }

    // Calculate Remaining Balance (ยอดจัดคงเหลือ)
    // Formula mock: Price Total - Down Total - Discount (ช่วยดาวน์) - จ่ายงวดล่วงหน้า (if applied to balance)
    const priceTotal = Number(formData.financePriceTotal) || 0;
    const downTotal = Number(formData.downTotal) || 0;
    const discount = Number(formData.downDiscount) || 0;
    const advancePayment = Number(formData.advancePayment) || 0;
    const remaining = Math.max(0, priceTotal - downTotal - discount - advancePayment);
    if (formData.remainingBalance !== remaining.toFixed(2)) {
      setField('remainingBalance', remaining.toFixed(2));
    }
  }, [
    formData.financePriceBeforeTax, 
    formData.downBeforeTax, 
    formData.downDiscount, 
    formData.advancePayment, 
    formData.financePriceTotal, 
    formData.downTotal,
    readOnly, 
    setField
  ]);

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Finance Price section */}
      <div className="space-y-5 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-indigo-900 border-b border-indigo-100/50 pb-3 mb-2 flex items-center gap-2">ราคาขายส่งไฟแนนซ์</SectionTitle>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ราคาก่อนภาษี" className="col-span-12 md:col-span-4" required>
            <InputField hideLabel type="text" value={formData.financePriceBeforeTax || ''} onChange={(e) => setField('financePriceBeforeTax', e.target.value)} />
          </Field>
          <Field label="ภาษี (VAT)" className="col-span-12 md:col-span-4">
            <InputField hideLabel type="text" value={formData.financePriceTax || ''} onChange={(e) => setField('financePriceTax', e.target.value)} />
          </Field>
          <Field label="ราคารวมภาษี" className="col-span-12 md:col-span-4">
            <InputField hideLabel type="text" className="!bg-gray-50 !font-normal" value={formData.financePriceTotal || ''} readOnly />
          </Field>
        </div>
        
        <div className="grid grid-cols-12 gap-4 mt-2">
          <Field label="มีหน้าออกใบกำกับ" className="col-span-12 md:col-span-4">
            <div className="flex items-center gap-4 h-[42px] px-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" 
                  checked={formData.hasInvoice || false} 
                  onChange={(e) => setField('hasInvoice', e.target.checked)} 
                />
                <span className="text-sm text-gray-700">ต้องการออกใบกำกับ</span>
              </label>
            </div>
          </Field>
          {formData.hasInvoice && (
            <Field label="เลือกตามวันที่เปิดขาย" className="col-span-12 md:col-span-4">
              <DatePicker value={formData.invoiceDate} onChange={(val) => setField('invoiceDate', val)} />
            </Field>
          )}
        </div>
      </div>

      {/* Down Payment & Discounts */}
      <div className="space-y-5 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-emerald-900 border-b border-emerald-100/50 pb-3 mb-2 flex items-center gap-2">ช่วยดาวน์ / เงินดาวน์ (ขายส่งไฟแนนซ์)</SectionTitle>
        
        <div className="grid grid-cols-12 gap-4 mb-4">
          <Field label="ส่วนลดช่วยดาวน์" className="col-span-12 md:col-span-4">
            <InputField hideLabel type="text" value={formData.downDiscount || ''} onChange={(e) => setField('downDiscount', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="เงินดาวน์ก่อนภาษี" className="col-span-12 md:col-span-4">
            <InputField hideLabel type="text" value={formData.downBeforeTax || ''} onChange={(e) => setField('downBeforeTax', e.target.value)} />
          </Field>
          <Field label="ภาษีเงินดาวน์" className="col-span-12 md:col-span-4">
            <InputField hideLabel type="text" value={formData.downTax || ''} onChange={(e) => setField('downTax', e.target.value)} />
          </Field>
          <Field label="เงินดาวน์รวมภาษี" className="col-span-12 md:col-span-4">
            <InputField hideLabel type="text" className="!bg-gray-50 !font-normal" value={formData.downTotal || ''} readOnly />
          </Field>
        </div>
      </div>

      {/* References & Payment */}
      <div className="space-y-5 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-blue-900 border-b border-blue-100/50 pb-3 mb-2 flex items-center gap-2">การจอง / เทิร์นรถ / ยอดจัด</SectionTitle>
        
        <div className="grid grid-cols-12 gap-4">
          <Field label="ใบจอง (ดึงที่ยังไม่ได้ใช้)" className="col-span-12 md:col-span-6">
            <LookupField label="" value={formData.reservationNo} placeholder="เลือกเลขที่ใบจอง" onClick={() => setModalOpen?.('reservationNo', true)} />
          </Field>
          <Field label="รถเทิร์น เลขทะเบียน (ที่ยังไม่ได้ใช้)" className="col-span-12 md:col-span-6">
            <LookupField label="" value={formData.tradeInCarNo} placeholder="เลือกเลขทะเบียนรถเทิร์น" onClick={() => setModalOpen?.('tradeInCarNo', true)} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4 mt-4">
          <Field label="จ่ายงวดล่วงหน้า" className="col-span-12 md:col-span-6">
            <InputField hideLabel type="text" value={formData.advancePayment || ''} onChange={(e) => setField('advancePayment', e.target.value)} />
          </Field>
          <Field label="ยอดจัดคงเหลือ" className="col-span-12 md:col-span-6">
            <InputField hideLabel type="text" className="!bg-blue-50 !text-blue-700 !font-normal" value={formData.remainingBalance || ''} readOnly />
          </Field>
        </div>
      </div>

    </fieldset>
  );
};
