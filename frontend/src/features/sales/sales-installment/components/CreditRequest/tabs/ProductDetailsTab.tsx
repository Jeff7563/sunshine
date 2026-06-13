import { SectionTitle } from '@/components';
import React from 'react';
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import DatePicker from "@/components/forms/DatePicker";
import { UnitInput } from '../../../../components/SalesUI';

export const ProductDetailsTab = ({ formState, setModalOpen, mocks, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Product Details (Full Width) */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">รายละเอียดสินค้า</SectionTitle>
        
        <div className="flex gap-6 mb-4 p-3 bg-gray-50 rounded-lg border border-gray-100 w-fit">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="productType" className="text-primary-500 focus:ring-primary-500 w-4 h-4" value="new" checked={formData.productType === 'new' || !formData.productType} onChange={() => setField('productType', 'new')} />
            <span className="text-sm font-semibold text-gray-700">รถมือ 1 (ใหม่)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="productType" className="text-primary-500 focus:ring-primary-500 w-4 h-4" value="used" checked={formData.productType === 'used'} onChange={() => setField('productType', 'used')} />
            <span className="text-sm font-semibold text-gray-700">รถมือ 2 (เก่า)</span>
          </label>
        </div>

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
          <Field label="ซีซี (CC)" className={`col-span-12 md:col-span-${formData.productType === 'used' ? '2' : '6'}`}>
            <InputField hideLabel value={formData.cc || ''} onChange={(e) => setField('cc', e.target.value)} />
          </Field>
          {formData.productType === 'used' && (
            <>
              <Field label="สภาพ" className="col-span-12 md:col-span-2">
                <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.condition || ''} onChange={(e) => setField('condition', e.target.value)}>
                  <option value="">เลือก...</option>
                  <option value="new">ใหม่</option>
                  <option value="used">เก่า</option>
                </select>
              </Field>
              <Field label="เกรด" className="col-span-12 md:col-span-2">
                <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.grade || ''} onChange={(e) => setField('grade', e.target.value)}>
                  <option value="">เลือกเกรด...</option>
                  {/* TODO: Fetch from parameters in the next phase */}
                  <option value="A">เกรด A</option>
                  <option value="B">เกรด B</option>
                  <option value="C">เกรด C</option>
                  <option value="D">เกรด D</option>
                </select>
              </Field>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:items-stretch">
        
        {/* ================= ROW 1 ================= */}
        {/* Left: Pricing & Down */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4 flex flex-col h-full">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ราคาขาย และ เงินดาวน์</SectionTitle>
          
          <div className="grid grid-cols-12 gap-4">
            <Field label="ราคาก่อนภาษี" className="col-span-12 xl:col-span-4">
              <UnitInput type="text" value={formData.priceBeforeTax || ''} onChange={(e) => setField('priceBeforeTax', e.target.value)} unit="บาท" />
            </Field>
            <Field label="ภาษี (VAT)" className="col-span-12 xl:col-span-4">
              <UnitInput type="text" value={formData.priceTax || ''} onChange={(e) => setField('priceTax', e.target.value)} unit="บาท" />
            </Field>
            <Field label="ราคารวม" className="col-span-12 xl:col-span-4">
              <UnitInput type="text" className="!bg-gray-50 !font-bold" value={formData.priceTotal || ''} readOnly unit="บาท" />
            </Field>
          </div>
          
          <div className="grid grid-cols-12 gap-4">
             <Field label="ราคาคงเหลือ" className="col-span-12 xl:col-span-4">
                <UnitInput type="text" className="!bg-blue-50 !text-blue-700 !font-bold" value={formData.remainingPrice || ''} onChange={(e) => setField('remainingPrice', e.target.value)} unit="บาท" />
             </Field>
             <Field label="ช่วยดาวน์" className="col-span-12 xl:col-span-4">
                <UnitInput type="text" value={formData.helpDownPayment || ''} onChange={(e) => setField('helpDownPayment', e.target.value)} unit="บาท" />
             </Field>
             <Field label="ผู้อนุมัติช่วยดาวน์" className="col-span-12 xl:col-span-4">
                <LookupField label="" value={formData.helpDownApprover} placeholder="เลือกผู้อนุมัติ" onClick={() => setModalOpen?.('helpDownApprover', true)} />
             </Field>
          </div>

          <div className="grid grid-cols-12 gap-4 pt-4 border-t border-gray-50 border-dashed mt-auto">
            <Field label="ดาวน์ก่อนภาษี" className="col-span-12 xl:col-span-4">
              <UnitInput type="text" value={formData.downBeforeTax || ''} onChange={(e) => setField('downBeforeTax', e.target.value)} unit="บาท" />
            </Field>
            <Field label="ภาษี (VAT)" className="col-span-12 xl:col-span-4">
              <UnitInput type="text" value={formData.downTax || ''} onChange={(e) => setField('downTax', e.target.value)} unit="บาท" />
            </Field>
            <Field label="รวมดาวน์" className="col-span-12 xl:col-span-4">
              <UnitInput type="text" className="!bg-gray-50 !font-bold" value={formData.downTotal || ''} readOnly unit="บาท" />
            </Field>
          </div>
        </div>

        {/* Right: Installments */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4 flex flex-col h-full">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">รายละเอียดการผ่อนชำระ</SectionTitle>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ยอดจัด" className="col-span-12 md:col-span-6" required>
              <UnitInput type="text" className="!bg-blue-50 !text-blue-700 !font-bold" value={formData.financeAmount || ''} onChange={(e) => setField('financeAmount', e.target.value)} unit="บาท" />
            </Field>
            <Field label="จำนวนงวด" className="col-span-12 md:col-span-6" required>
              <UnitInput type="text" value={formData.installments || ''} onChange={(e) => setField('installments', e.target.value)} unit="งวด" />
            </Field>
          </div>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ค่างวด" className="col-span-12 md:col-span-6" required>
              <UnitInput type="text" value={formData.installmentAmount || ''} onChange={(e) => setField('installmentAmount', e.target.value)} unit="บาท/งวด" />
            </Field>
            <Field label="ประเภทการผ่อน" className="col-span-12 md:col-span-6" required>
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.installmentType || ''} onChange={(e) => setField('installmentType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="monthly">รายเดือน</option>
                <option value="yearly">รายปี</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-12 gap-4">
            <Field label="วันดิวงวดแรก" className="col-span-12 md:col-span-6" required>
              <DatePicker value={formData.firstDueDate} onChange={(val) => setField('firstDueDate', val)} />
            </Field>
            <Field label="ชำระทุกวันที่" className="col-span-12 md:col-span-6" required>
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.payEveryDate || ''} onChange={(e) => setField('payEveryDate', e.target.value)}>
                <option value="">เลือก...</option>
                {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                  <option key={d} value={d}>วันที่ {d}</option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        {/* ================= ROW 2 ================= */}
        {/* Left: Booking & Trade-in */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4 flex flex-col h-full">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">จอง / รถเทิร์น</SectionTitle>
          <div className="grid grid-cols-1 gap-4">
             <Field label="เลขที่ใบจอง">
               <LookupField label="" value={formData.bookingNo} placeholder="ดึงตามใบจองที่ยังไม่ได้ใช้" onClick={() => setModalOpen?.('booking', true)} />
             </Field>
             <Field label="รถเทิร์น (เลขตัวถัง)">
               <LookupField label="" value={formData.tradeInChassis} placeholder="ดึงตามเลขที่ยังไม่ได้ใช้" onClick={() => setModalOpen?.('tradeIn', true)} />
             </Field>
          </div>
        </div>

        {/* Right: Vehicle Usage */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4 flex flex-col h-full">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ข้อมูลผู้ใช้รถ</SectionTitle>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ผู้ใช้รถ" className="col-span-12 md:col-span-6">
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.userType || ''} onChange={(e) => setField('userType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="self">ใช้เอง</option>
                <option value="other">บุคคลอื่น</option>
              </select>
            </Field>
            <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userName || ''} onChange={(e) => setField('userName', e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-12 gap-4">
            <Field label="เบอร์โทรศัพท์" className="col-span-12 md:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userPhone || ''} onChange={(e) => setField('userPhone', e.target.value)} />
            </Field>
            <Field label="ความสัมพันธ์" className="col-span-12 md:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userRelation || ''} onChange={(e) => setField('userRelation', e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-4 mt-auto pt-4 border-t border-gray-50 border-dashed">
            <Field label="สถานที่ใช้งานรถ (ในพื้นที่ / นอกพื้นที่)">
              <div className="flex gap-2">
                <select className="w-1/3 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.useAreaType || ''} onChange={(e) => setField('useAreaType', e.target.value)}>
                  <option value="">เลือก...</option>
                  <option value="in_area">ในพื้นที่</option>
                  <option value="out_area">นอกพื้นที่</option>
                </select>
                <InputField hideLabel className="w-2/3" value={formData.useAreaDetail || ''} onChange={(e) => setField('useAreaDetail', e.target.value)} placeholder="ระบุจังหวัด, เขต..." />
              </div>
            </Field>
          </div>
        </div>

      </div>

      {/* Insurance & Fees (Full Width Bottom) */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ค่าใช้จ่ายอื่นๆ / ประกันภัย</SectionTitle>
        <div className="grid grid-cols-12 gap-4 items-end">
          <Field label="ทะเบียน+พรบ." className="col-span-12 lg:col-span-4">
            <div className="flex gap-2">
              <select className="w-1/2 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.regActPayer || ''} onChange={(e) => setField('regActPayer', e.target.value)}>
                <option value="">เลือกผู้จ่าย...</option>
                <option value="shop">ร้านออกให้</option>
                <option value="self">จ่ายเอง</option>
              </select>
              <UnitInput type="text" className="w-1/2" value={formData.feeRegAct || ''} onChange={(e) => setField('feeRegAct', e.target.value)} unit="บาท" />
            </div>
          </Field>
          <Field label="ประกันรถหาย" className="col-span-12 lg:col-span-5">
            <div className="flex gap-2">
              <select className="w-2/5 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.lostInsPayer || ''} onChange={(e) => setField('lostInsPayer', e.target.value)}>
                <option value="">เลือกผู้จ่าย...</option>
                <option value="shop">ร้านออกให้</option>
                <option value="self">จ่ายเอง</option>
              </select>
              <UnitInput type="text" className="w-2/5" value={formData.lostInsYears || ''} onChange={(e) => setField('lostInsYears', e.target.value)} unit="ปี" placeholder="จำนวนปี" />
              <UnitInput type="text" className="w-1/5" value={formData.feeLostIns || ''} onChange={(e) => setField('feeLostIns', e.target.value)} unit="บาท" />
            </div>
          </Field>
          <Field label="จ่ายงวดล่วงหน้า" className="col-span-12 lg:col-span-3">
             <UnitInput type="text" value={formData.advancePayment || ''} onChange={(e) => setField('advancePayment', e.target.value)} unit="บาท" />
          </Field>
        </div>
        
        <div className="grid grid-cols-12 gap-4">
          <Field label="ค่านำพา" className="col-span-12 lg:col-span-3">
            <UnitInput type="text" value={formData.referralFee || formData.teaMoney || ''} onChange={(e) => { setField('referralFee', e.target.value); setField('teaMoney', e.target.value); }} unit="บาท" />
          </Field>
          <Field label="ค่าโอน" className="col-span-12 lg:col-span-3">
            <UnitInput type="text" value={formData.feeTransfer || ''} onChange={(e) => setField('feeTransfer', e.target.value)} unit="บาท" />
          </Field>
          <Field label="เบ็ดเตล็ด" className="col-span-12 lg:col-span-3">
            <UnitInput type="text" value={formData.feeMisc || ''} onChange={(e) => setField('feeMisc', e.target.value)} unit="บาท" />
          </Field>
          <Field label="ยอดสุทธิที่ต้องชำระ" className="col-span-12 lg:col-span-3">
             <UnitInput type="text" className="!bg-primary-50 !text-primary-700 !font-bold" value={formData.netPayable || ''} onChange={(e) => setField('netPayable', e.target.value)} unit="บาท" />
          </Field>
        </div>
      </div>

    </fieldset>
  );
};
