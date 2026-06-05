import React from 'react';
import { TbFolder } from 'react-icons/tb';
import { FormField as Field, InputField, LookupField } from '@/components/forms';

export const FinancialTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <div className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90' : ''}`}>
      
      {/* ส่วน ราคาขายสด */}
      <fieldset disabled={readOnly} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-gray-800 border-b pb-2 mb-4">ราคาขายสด</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Field label="ราคาก่อนภาษี" required>
            <InputField 
              type="text" 
              hideLabel 
              placeholder="0.00" 
              value={formData.cashPriceBeforeTax} 
              onChange={(e) => setField('cashPriceBeforeTax', e.target.value)} 
            />
          </Field>
          <Field label="ภาษี (VAT)">
            <InputField 
              type="text" 
              hideLabel 
              placeholder="0.00" 
              value={formData.cashPriceTax} 
              onChange={(e) => setField('cashPriceTax', e.target.value)} 
            />
          </Field>
          <Field label="ราคารวมภาษี">
            <InputField 
              type="text" 
              hideLabel 
              placeholder="0.00" 
              value={formData.cashPriceTotal} 
              onChange={(e) => setField('cashPriceTotal', e.target.value)} 
              className="bg-gray-50 font-semibold"
            />
          </Field>
        </div>
      </fieldset>

      {/* ส่วน ส่วนลด */}
      <fieldset disabled={readOnly} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h3 className="text-sm font-bold text-gray-800">ส่วนลดและการอนุมัติ</h3>
          <span className="text-xs text-rose-500 font-medium bg-rose-50 px-2 py-1 rounded-md">
            ส่วนกรอกใบคำขอ: ถ้ามีส่วนลด ต้องอนุมัติก่อน
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Field label="ส่วนลด (มีให้เลือก/กรอกเอง)">
            <LookupField
              hideLabel
              placeholder="0.00"
              value={formData.discountAmount}
              onChange={(e: any) => setField('discountAmount', e.target.value)}
              onClick={() => setModalOpen('discountAmount', true)}
              readOnly={false}
            />
          </Field>
          <Field label="เลขที่อนุมัติส่วนลด">
            <InputField 
              type="text" 
              hideLabel 
              placeholder="กรอกเลขที่อนุมัติ" 
              value={formData.discountApprovalNo} 
              onChange={(e) => setField('discountApprovalNo', e.target.value)} 
            />
          </Field>
          <Field label="ผู้อนุมัติสาขากรอก">
            <LookupField
              hideLabel
              placeholder="เลือกผู้อนุมัติ"
              value={formData.approverName}
              onClick={() => setModalOpen('approverName', true)}
            />
          </Field>
        </div>
      </fieldset>

      {/* ส่วน การจอง / เทิร์นรถ */}
      <fieldset disabled={readOnly} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-gray-800 border-b pb-2 mb-4">การจอง / เทิร์นรถ</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="ใบจอง (ดึงที่ยังไม่ได้ใช้)">
            <LookupField
              hideLabel
              placeholder="เลือกเลขที่ใบจอง"
              value={formData.reservationNo}
              onClick={() => setModalOpen('reservationNo', true)}
            />
          </Field>
          <Field label="รถเทิร์น เลขทะเบียน (ที่ยังไม่ได้ใช้)">
            <LookupField
              hideLabel
              placeholder="เลือกเลขทะเบียนรถเทิร์น"
              value={formData.tradeInCarNo}
              onClick={() => setModalOpen('tradeInCarNo', true)}
            />
          </Field>
        </div>
      </fieldset>

    </div>
  );
};
