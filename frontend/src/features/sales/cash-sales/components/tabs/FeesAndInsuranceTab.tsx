import { SectionTitle } from '@/components';
import React from 'react';
import { FormField as Field, InputField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';

export const FeesAndInsuranceTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <div className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90' : ''}`}>
      
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100 first:border-0 first:pt-0">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">ทะเบียน พ.ร.บ. และ ประกันภัย</SectionTitle>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="ทะเบียน + พ.ร.บ. (ฟรี/จ่ายเอง)">
            <select
              className="w-full h-10 px-3 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm"
              value={formData.actPaymentType}
              onChange={(e) => setField('actPaymentType', e.target.value)}
            >
              <option value="">เลือกรูปแบบ</option>
              <option value="free">ฟรี</option>
              <option value="self">จ่ายเอง</option>
            </select>
          </Field>
          {formData.actPaymentType === 'self' && (
            <Field label="จำนวนเงิน (ทะเบียน + พ.ร.บ.)">
              <InputField 
                type="text" 
                hideLabel 
                placeholder="0.00" 
                value={formData.actFee} 
                onChange={(e) => setField('actFee', e.target.value)} 
              />
            </Field>
          )}

          <Field label="ประกันภัยรถหาย (ฟรี/จ่ายเอง)">
            <select
              className="w-full h-10 px-3 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm"
              value={formData.insurancePaymentType}
              onChange={(e) => setField('insurancePaymentType', e.target.value)}
            >
              <option value="">เลือกรูปแบบ</option>
              <option value="free">ฟรี</option>
              <option value="self">จ่ายเอง</option>
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="จำนวนปีที่เอาประกัน">
              <select
                className="w-full h-10 px-3 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm"
                value={formData.insuranceYears}
                onChange={(e) => setField('insuranceYears', e.target.value)}
              >
                {[1, 2, 3, 4, 5].map((y) => (
                  <option key={y} value={y}>{y} ปี</option>
                ))}
              </select>
            </Field>
            {formData.insurancePaymentType === 'self' && (
              <Field label="จำนวนเงิน (ประกันรถหาย)">
                <InputField 
                  type="text" 
                  hideLabel 
                  placeholder="0.00" 
                  value={formData.insuranceFee} 
                  onChange={(e) => setField('insuranceFee', e.target.value)} 
                />
              </Field>
            )}
          </div>

          {/* New row for coverage dates */}
          <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <Field label="วันที่รับคุ้มครอง">
              <DatePicker 
                value={formData.coverageStartDate || ''} 
                onChange={(val) => setField('coverageStartDate', val)} 
              />
            </Field>
            <Field label="วันที่สิ้นสุดคุ้มครอง">
              <DatePicker 
                value={formData.coverageEndDate || ''} 
                onChange={(val) => setField('coverageEndDate', val)} 
              />
            </Field>
          </div>
        </div>
      </fieldset>

      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">สรุปยอดชำระ</SectionTitle>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="ยอดสุทธิที่ต้องชำระ">
            <InputField 
              type="text" 
              hideLabel 
              placeholder="0.00" 
              value={formData.netPayable} 
              onChange={(e) => setField('netPayable', e.target.value)} 
              className="bg-blue-50 text-blue-700 font-normal"
            />
          </Field>
          <Field label="ค่านำพา">
            <InputField 
              type="text" 
              hideLabel 
              placeholder="0.00" 
              value={formData.deliveryFee} 
              onChange={(e) => setField('deliveryFee', e.target.value)} 
            />
          </Field>
        </div>
      </fieldset>

    </div>
  );
};
