import { SectionTitle } from '@/components';
import React from 'react';
import { FormField as Field, InputField, LookupField } from '@/components/forms';

export const ProductDetailsTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">รายละเอียดสินค้า</SectionTitle>
        
        <div className="grid grid-cols-12 gap-4">
          <Field label="เลขตัวถัง" className="col-span-12 md:col-span-5" required>
            <div className="flex gap-2">
              <InputField hideLabel value={formData.chassisNo || ''} onChange={(e) => setField('chassisNo', e.target.value)} />
              <button type="button" onClick={() => setModalOpen?.('chassisDetail', true)} className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-primary-200 bg-primary-50 text-primary-600 text-xs font-semibold hover:bg-primary-100 transition-colors shrink-0">
                รายละเอียดตัวถัง
              </button>
            </div>
          </Field>
          <Field label="เลขเครื่อง" className="col-span-12 md:col-span-4" required>
            <InputField hideLabel value={formData.engineNo || ''} onChange={(e) => setField('engineNo', e.target.value)} />
          </Field>
          <Field label="อัตราภาษี (%)" className="col-span-12 md:col-span-3" required>
            <InputField hideLabel type="number" value={formData.vatRate ?? 7} onChange={(e) => setField('vatRate', Number(e.target.value))} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="ยี่ห้อ" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen?.('brand', true)} />
          </Field>
          <Field label="รุ่น" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen?.('model', true)} />
          </Field>
          <Field label="แบบ" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => setModalOpen?.('variant', true)} />
          </Field>
          <Field label="สี" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen?.('color', true)} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="ขนาด CC." className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.cc || ''} onChange={(e) => setField('cc', e.target.value)} />
          </Field>
          <Field label="สภาพรถ" className="col-span-12 md:col-span-4">
            <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" 
              value={formData.condition || ''} 
              onChange={(e) => setField('condition', e.target.value)}
            >
              <option value="">เลือก...</option>
              <option value="new">ใหม่</option>
              <option value="used">เก่า (มือสอง)</option>
            </select>
          </Field>
          <Field label="เกรด" className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.grade || ''} onChange={(e) => setField('grade', e.target.value)} />
          </Field>
        </div>
      </div>

    </fieldset>
  );
};
