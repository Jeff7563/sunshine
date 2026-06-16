import { SectionTitle } from '@/components';
import React from 'react';
import { FormField as Field, InputField, LookupField } from '@/components/forms';

export const ProductDetailsTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      <div className="space-y-5 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-teal-900 border-b border-teal-100/50 pb-3 mb-2 flex items-center gap-2">
          รายละเอียดสินค้า
        </SectionTitle>
        
        <div className="grid grid-cols-12 gap-5">
          <Field label="เลขตัวถัง" className="col-span-12 md:col-span-6" required>
            <InputField hideLabel value={formData.chassisNo || ''} onChange={(e) => setField('chassisNo', e.target.value)} />
          </Field>
          <Field label="เลขเครื่อง" className="col-span-12 md:col-span-6" required>
            <InputField hideLabel value={formData.engineNo || ''} onChange={(e) => setField('engineNo', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-5 pt-2">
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

        <div className="grid grid-cols-12 gap-5 pt-2 border-t border-teal-50">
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
