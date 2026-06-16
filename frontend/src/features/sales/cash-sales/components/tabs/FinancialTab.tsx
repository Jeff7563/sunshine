import { SectionTitle } from '@/components';
import React from 'react';

import { FormField as Field, InputField, LookupField } from '@/components/forms';

export const FinancialTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <div className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90' : ''}`}>
      
      {/* ส่วน ราคาขายสด */}
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100 first:border-0 first:pt-0">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">ราคาขายสด</SectionTitle>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              className="bg-gray-50 font-normal"
            />
          </Field>
        </div>
      </fieldset>

      {/* ส่วน ส่วนลด */}
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
          <SectionTitle as="h3" className="text-base font-bold text-slate-800 flex items-center gap-2">ส่วนลดและการอนุมัติ</SectionTitle>
          <span className="text-xs text-rose-500 font-medium bg-rose-50 px-2 py-1 rounded-md">
            ส่วนกรอกใบคำขอ: ถ้ามีส่วนลด ต้องอนุมัติก่อน
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">การจอง / เทิร์นรถ</SectionTitle>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

      {/* ส่วน สรุปรายการรับเงิน */}
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
          <SectionTitle as="h3" className="text-base font-bold text-slate-800 flex items-center gap-2">สรุปรายการรับเงิน (ส่ง Cashier)</SectionTitle>
        </div>
        
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-3 font-semibold border-b">ชำระค่า</th>
                <th className="px-4 py-3 font-semibold border-b">รายการชำระ</th>
                <th className="px-4 py-3 font-semibold border-b text-center">ภาษี</th>
                <th className="px-4 py-3 font-semibold border-b text-right">จำนวนเงิน</th>
                <th className="px-4 py-3 font-semibold border-b text-center">ส่งยอด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 text-gray-500">เงินดาวน์</td>
                <td className="px-4 py-3 text-gray-500">-</td>
                <td className="px-4 py-3 text-center text-gray-500">VAT</td>
                <td className="px-4 py-3 text-right font-medium">0.00</td>
                <td className="px-4 py-3 text-center">
                  <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
                </td>
              </tr>
              {/* Add more rows if needed */}
              <tr>
                <td className="px-4 py-3 text-gray-500">ค่ามัดจำป้ายแดง</td>
                <td className="px-4 py-3 text-gray-500">-</td>
                <td className="px-4 py-3 text-center text-gray-500">No VAT</td>
                <td className="px-4 py-3 text-right font-medium">0.00</td>
                <td className="px-4 py-3 text-center">
                  <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
                </td>
              </tr>
            </tbody>
          </table>
          <div className="p-3 bg-gray-50 border-t border-gray-200 flex justify-between items-center text-sm">
             <button type="button" className="text-primary-600 hover:text-primary-700 font-medium">+ เพิ่มรายการ</button>
             <span className="text-rose-500 font-medium text-xs">โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าอีกครั้ง หลังจากบันทึกแล้วจะไม่สามารถแก้ได้</span>
          </div>
        </div>
      </fieldset>

    </div>
  );
};
