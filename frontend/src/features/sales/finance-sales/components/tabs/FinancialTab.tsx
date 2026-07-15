import { SectionTitle } from '@/components';
import { useEffect } from 'react';
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import DatePicker from "@/components/forms/DatePicker";


export const FinancialTab = ({ formState, setModalOpen, readOnly, reservationOptions, tradeInOptions }: any) => {
  const { formData, setField } = formState;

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
    formData.financePriceTax,
    formData.downTax,
    formData.remainingBalance,
    readOnly, 
    setField
  ]);

  return (
    <fieldset disabled={readOnly} className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Finance Price section */}
      <div className="space-y-4 pt-5 border-t border-slate-100 first:border-0 first:pt-0">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">ราคาขายส่งไฟแนนซ์</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="ราคาก่อนภาษี" required>
            <InputField hideLabel type="text" value={formData.financePriceBeforeTax || ''} onChange={(e) => setField('financePriceBeforeTax', e.target.value)} />
          </Field>
          <Field label="ภาษี (VAT)">
            <InputField hideLabel type="text" value={formData.financePriceTax || ''} onChange={(e) => setField('financePriceTax', e.target.value)} />
          </Field>
          <Field label="ราคารวมภาษี">
            <InputField hideLabel type="text" className="!bg-gray-50 !font-normal" value={formData.financePriceTotal || ''} readOnly />
          </Field>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
          <Field label="มีหน้าออกใบกำกับ">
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
            <Field label="เลือกตามวันที่เปิดขาย">
              <DatePicker value={formData.invoiceDate} onChange={(val) => setField('invoiceDate', val)} />
            </Field>
          )}
        </div>
      </div>

      {/* Down Payment & Discounts */}
      <div className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">ช่วยดาวน์ / เงินดาวน์ (ขายส่งไฟแนนซ์)</SectionTitle>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Field label="ส่วนลดช่วยดาวน์">
            <InputField hideLabel type="text" value={formData.downDiscount || ''} onChange={(e) => setField('downDiscount', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="เงินดาวน์ก่อนภาษี">
            <InputField hideLabel type="text" value={formData.downBeforeTax || ''} onChange={(e) => setField('downBeforeTax', e.target.value)} />
          </Field>
          <Field label="ภาษีเงินดาวน์">
            <InputField hideLabel type="text" value={formData.downTax || ''} onChange={(e) => setField('downTax', e.target.value)} />
          </Field>
          <Field label="เงินดาวน์รวมภาษี">
            <InputField hideLabel type="text" className="!bg-gray-50 !font-normal" value={formData.downTotal || ''} readOnly />
          </Field>
        </div>
      </div>

      {/* References & Payment */}
      <div className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">การจอง / เทิร์นรถ / ยอดจัด</SectionTitle>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="ใบจอง (ดึงที่ยังไม่ได้ใช้)">
            <LookupField
              label=""
              value={formData.reservationNo}
              onChange={(val: string | number) => setField('reservationNo', String(val))}
              placeholder="พิมพ์ค้นหาเลขที่ใบจอง..."
              options={reservationOptions || []}
              onClick={() => setModalOpen?.('reservationNo', true)}
            />
          </Field>
          <Field label="รถเทิร์น เลขทะเบียน (ที่ยังไม่ได้ใช้)">
            <LookupField
              label=""
              value={formData.tradeInCarNo}
              onChange={(val: string | number) => setField('tradeInCarNo', String(val))}
              placeholder="พิมพ์ค้นหาเลขทะเบียนรถเทิร์น..."
              options={tradeInOptions || []}
              onClick={() => setModalOpen?.('tradeInCarNo', true)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Field label="จ่ายงวดล่วงหน้า">
            <InputField hideLabel type="text" value={formData.advancePayment || ''} onChange={(e) => setField('advancePayment', e.target.value)} />
          </Field>
          <Field label="ยอดจัดคงเหลือ">
            <InputField hideLabel type="text" className="!bg-blue-50 !text-blue-700 !font-normal" value={formData.remainingBalance || ''} readOnly />
          </Field>
        </div>
      </div>

    </fieldset>
  );
};
