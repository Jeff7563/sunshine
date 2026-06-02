import React from 'react';
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import DatePicker from "@/components/forms/DatePicker";
import { UnitInput } from '../../../../components/SalesUI';

export const ProductDetailsTab = ({ formState, setModalOpen, mocks, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Product Details */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">รายละเอียดสินค้า</h3>
        <div className="grid grid-cols-12 gap-4">
          <Field label="เลขเครื่อง" className="col-span-12 md:col-span-3" required>
            <InputField hideLabel value={formData.engineNo || ''} onChange={(e) => setField('engineNo', e.target.value)} />
          </Field>
          <Field label="เลขถัง (Chassis)" className="col-span-12 md:col-span-3" required>
            <InputField hideLabel value={formData.chassisNo || ''} onChange={(e) => setField('chassisNo', e.target.value)} />
          </Field>
          <Field label="ยี่ห้อ" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen?.('brand', true)} />
          </Field>
          <Field label="รุ่น" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen?.('model', true)} />
          </Field>
        </div>
        <div className="grid grid-cols-12 gap-4">
          <Field label="แบบ" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => setModalOpen?.('variant', true)} />
          </Field>
          <Field label="สี" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen?.('color', true)} />
          </Field>
          <Field label="ซีซี (CC)" className="col-span-12 md:col-span-3">
            <InputField hideLabel value={formData.cc || ''} onChange={(e) => setField('cc', e.target.value)} />
          </Field>
          <Field label="สภาพ" className="col-span-12 md:col-span-3">
            <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white h-[42px]" value={formData.condition || ''} onChange={(e) => setField('condition', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="new">ใหม่</option>
              <option value="used">เก่า</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pricing */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ราคาขาย</h3>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ราคาก่อนภาษี" className="col-span-12 md:col-span-4">
              <UnitInput type="text" value={formData.priceBeforeTax || ''} onChange={(e) => setField('priceBeforeTax', e.target.value)} unit="บาท" />
            </Field>
            <Field label="ภาษี (VAT)" className="col-span-12 md:col-span-4">
              <UnitInput type="text" value={formData.priceTax || ''} onChange={(e) => setField('priceTax', e.target.value)} unit="บาท" />
            </Field>
            <Field label="ราคารวม" className="col-span-12 md:col-span-4">
              <UnitInput type="text" className="!bg-gray-50 !font-bold" value={formData.priceTotal || ''} readOnly unit="บาท" />
            </Field>
          </div>
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4 mt-6">เงินดาวน์</h3>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ดาวน์ก่อนภาษี" className="col-span-12 md:col-span-4">
              <UnitInput type="text" value={formData.downBeforeTax || ''} onChange={(e) => setField('downBeforeTax', e.target.value)} unit="บาท" />
            </Field>
            <Field label="ภาษี (VAT)" className="col-span-12 md:col-span-4">
              <UnitInput type="text" value={formData.downTax || ''} onChange={(e) => setField('downTax', e.target.value)} unit="บาท" />
            </Field>
            <Field label="รวมดาวน์" className="col-span-12 md:col-span-4">
              <UnitInput type="text" className="!bg-gray-50 !font-bold" value={formData.downTotal || ''} readOnly unit="บาท" />
            </Field>
          </div>
        </div>

        {/* Installments */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">รายละเอียดการผ่อนชำระ</h3>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ยอดจัด" className="col-span-12 md:col-span-6" required>
              <UnitInput type="text" className="!bg-blue-50 !text-blue-700 !font-bold" value={formData.financeAmount || ''} onChange={(e) => setField('financeAmount', e.target.value)} unit="บาท" />
            </Field>
            <Field label="จำนวนงวด" className="col-span-12 md:col-span-6" required>
              <UnitInput type="text" value={formData.installments || ''} onChange={(e) => setField('installments', e.target.value)} unit="งวด" />
            </Field>
          </div>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ค่างวด" className="col-span-12 md:col-span-4" required>
              <UnitInput type="text" value={formData.installmentAmount || ''} onChange={(e) => setField('installmentAmount', e.target.value)} unit="บาท/งวด" />
            </Field>
            <Field label="วันที่ดิว (Due Date)" className="col-span-12 md:col-span-4" required>
              <DatePicker value={formData.dueDate} onChange={(val) => setField('dueDate', val)} />
            </Field>
            <Field label="ลักษณะการส่ง" className="col-span-12 md:col-span-4" required>
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white h-[42px]" value={formData.paymentType || ''} onChange={(e) => setField('paymentType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="front">ส่งหน้า (จ่ายก่อน)</option>
                <option value="back">ส่งหลัง (จ่ายทีหลัง)</option>
              </select>
            </Field>
          </div>
        </div>
      </div>

      {/* Insurance & Fees */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ค่าใช้จ่ายอื่นๆ / ประกันภัย</h3>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ประกันภัย" className="col-span-12 md:col-span-2">
            <UnitInput type="text" value={formData.feeInsurance || ''} onChange={(e) => setField('feeInsurance', e.target.value)} unit="บาท" />
          </Field>
          <Field label="พ.ร.บ." className="col-span-12 md:col-span-2">
            <UnitInput type="text" value={formData.feeAct || ''} onChange={(e) => setField('feeAct', e.target.value)} unit="บาท" />
          </Field>
          <Field label="ประกันชีวิต" className="col-span-12 md:col-span-2">
            <UnitInput type="text" value={formData.feeLifeInsurance || ''} onChange={(e) => setField('feeLifeInsurance', e.target.value)} unit="บาท" />
          </Field>
          <Field label="ค่าโอน" className="col-span-12 md:col-span-2">
            <UnitInput type="text" value={formData.feeTransfer || ''} onChange={(e) => setField('feeTransfer', e.target.value)} unit="บาท" />
          </Field>
          <Field label="เบ็ดเตล็ด" className="col-span-12 md:col-span-2">
            <UnitInput type="text" value={formData.feeMisc || ''} onChange={(e) => setField('feeMisc', e.target.value)} unit="บาท" />
          </Field>
          <Field label="อื่นๆ" className="col-span-12 md:col-span-2">
            <UnitInput type="text" value={formData.feeOther || ''} onChange={(e) => setField('feeOther', e.target.value)} unit="บาท" />
          </Field>
        </div>
      </div>

    </fieldset>
  );
};
