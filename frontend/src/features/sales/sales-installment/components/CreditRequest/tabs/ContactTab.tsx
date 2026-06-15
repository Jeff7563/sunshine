import { SectionTitle } from '@/components';
import React from 'react';
import { FormField as Field, InputField, LookupField } from '@/components/forms';

export const ContactTab = ({ formState, setModalOpen, mocks, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Primary Contacts */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ช่องทางติดต่ออื่นๆ</SectionTitle>
        <div className="grid grid-cols-12 gap-4">
          <Field label="Line ID" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.lineId || ''} onChange={(e) => setField('lineId', e.target.value)} />
          </Field>
          <Field label="Email" className="col-span-12 md:col-span-6">
            <InputField type="email" hideLabel value={formData.email || ''} onChange={(e) => setField('email', e.target.value)} />
          </Field>
        </div>
      </div>

      {/* References & Village Headman in one card */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
        <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">บุคคลอ้างอิง และผู้ใหญ่บ้าน</SectionTitle>
        
        {/* Reference 1 */}
        <div className="space-y-4">
          <SectionTitle as="h4" className="text-sm font-semibold text-gray-700">บุคคลอ้างอิงคนที่ 1</SectionTitle>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ความสัมพันธ์" className="col-span-12 md:col-span-4" required>
              <LookupField label="" value={formData.ref1Relation} placeholder="เลือกความสัมพันธ์" onClick={() => setModalOpen?.('ref1Relation', true)} />
            </Field>
            <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-4" required>
              <InputField hideLabel value={formData.ref1Name || ''} onChange={(e) => setField('ref1Name', e.target.value)} />
            </Field>
            <Field label="เบอร์โทรศัพท์" className="col-span-12 md:col-span-4" required>
              <InputField hideLabel value={formData.ref1Tel || ''} onChange={(e) => setField('ref1Tel', e.target.value.replace(/\D/g, '').slice(0, 10))} maxLength={10} placeholder="08XXXXXXXX" />
            </Field>
          </div>
        </div>

        <div className="border-t border-dashed border-gray-200"></div>

        {/* Reference 2 */}
        <div className="space-y-4">
          <SectionTitle as="h4" className="text-sm font-semibold text-gray-700">บุคคลอ้างอิงคนที่ 2</SectionTitle>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ความสัมพันธ์" className="col-span-12 md:col-span-4">
              <LookupField label="" value={formData.ref2Relation} placeholder="เลือกความสัมพันธ์" onClick={() => setModalOpen?.('ref2Relation', true)} />
            </Field>
            <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-4">
              <InputField hideLabel value={formData.ref2Name || ''} onChange={(e) => setField('ref2Name', e.target.value)} />
            </Field>
            <Field label="เบอร์โทรศัพท์" className="col-span-12 md:col-span-4">
              <InputField hideLabel value={formData.ref2Tel || ''} onChange={(e) => setField('ref2Tel', e.target.value.replace(/\D/g, '').slice(0, 10))} maxLength={10} placeholder="08XXXXXXXX" />
            </Field>
          </div>
        </div>

        <div className="border-t border-dashed border-gray-200"></div>

        {/* Village Headman */}
        <div className="space-y-4">
          <SectionTitle as="h4" className="text-sm font-semibold text-gray-700">ผู้ใหญ่บ้าน</SectionTitle>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ชื่อ-นามสกุล ผู้ใหญ่บ้าน (ถ้ามี)" className="col-span-12 md:col-span-6">
              <InputField hideLabel value={formData.headmanName || ''} onChange={(e) => setField('headmanName', e.target.value)} />
            </Field>
            <Field label="เบอร์โทรศัพท์ผู้ใหญ่บ้าน" className="col-span-12 md:col-span-6">
              <InputField hideLabel value={formData.headmanTel || ''} onChange={(e) => setField('headmanTel', e.target.value.replace(/\D/g, '').slice(0, 10))} maxLength={10} placeholder="08XXXXXXXX" />
            </Field>
          </div>
        </div>
      </div>

    </fieldset>
  );
};
