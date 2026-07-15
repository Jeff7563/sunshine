import { SectionTitle } from '@/components';

import { FormField as Field, InputField, LookupField, ThailandAddressSelector } from '@/components/forms';

// ยังไม่มี master table เรื่องลักษณะที่อยู่อาศัย ใช้ list มาตรฐานเดียวกับ
// CreditLookupModals.tsx (HOUSING_TYPE_OPTIONS) — คงไว้เป็น local const ที่นี่
// เพราะไฟล์ต้นทางไม่ได้ export
const HOUSING_TYPE_OPTIONS = [
  { code: 'own', name: 'บ้านตนเอง' },
  { code: 'parent', name: 'บ้านบิดามารดา' },
  { code: 'rent', name: 'บ้านเช่า / หอพัก' },
  { code: 'welfare', name: 'บ้านสวัสดิการ / แฟลต' },
];

export const AddressTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>

      {/* Current Address */}
      <div className="space-y-4">
        <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 mb-4">ที่อยู่ปัจจุบัน</SectionTitle>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ที่อยู่ปัจจุบัน (บ้านเลขที่, ซอย, ถนน)" className="col-span-12" required>
            <textarea className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 min-h-[80px] bg-white" value={formData.currentAddress || ''} onChange={(e) => setField('currentAddress', e.target.value)} />
          </Field>
          <div className="col-span-12">
            <ThailandAddressSelector 
              provinceId={formData.currentProvinceId}
              amphureId={formData.currentAmphureId}
              districtId={formData.currentDistrictId}
              zipCode={formData.currentZipCode}
              onChange={(data) => {
                setField('currentProvinceId', data.provinceId);
                setField('currentAmphureId', data.amphureId);
                setField('currentDistrictId', data.districtId);
                setField('currentZipCode', data.zipCode);
              }}
              disabled={readOnly}
            />
          </div>
          <Field label="พิกัด GPS" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.gps_coordinates || ''} onChange={(e) => setField('gps_coordinates', e.target.value)} placeholder="เช่น 13.7563, 100.5018" />
          </Field>
          <Field label="สถานที่สำคัญ" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.currentAddressLandmark || ''} onChange={(e) => setField('currentAddressLandmark', e.target.value)} />
          </Field>
          <Field label="ลักษณะที่อยู่อาศัย" className="col-span-12 md:col-span-3" required>
            <LookupField
              label=""
              value={formData.housingType}
              onChange={(val: string | number) => setField('housingType', String(val))}
              placeholder="พิมพ์ค้นหาลักษณะที่อยู่อาศัย..."
              options={HOUSING_TYPE_OPTIONS.map((o) => ({ value: o.name, label: o.name }))}
              onClick={() => setModalOpen?.('housingType', true)}
            />
          </Field>
          <Field label="ระยะเวลาที่อยู่อาศัย" className="col-span-12 md:col-span-3">
            <InputField hideLabel value={formData.housingDuration || ''} onChange={(e) => setField('housingDuration', e.target.value)} placeholder="เช่น 2 ปี 5 เดือน" />
          </Field>
        </div>
      </div>

      {/* Shipping Address */}
      <div className="space-y-4 pt-6 border-t border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">ที่อยู่จัดส่งเอกสาร</SectionTitle>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
              checked={formData.shippingSameAsCurrent}
              onChange={(e) => setField('shippingSameAsCurrent', e.target.checked)}
            />
            <span className="text-sm text-gray-600">ใช้ที่อยู่ปัจจุบัน</span>
          </label>
        </div>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ที่อยู่จัดส่งเอกสาร (บ้านเลขที่, ซอย, ถนน)" className="col-span-12" required={!formData.shippingSameAsCurrent}>
            <textarea
              className={`w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 min-h-[80px] ${formData.shippingSameAsCurrent ? 'bg-gray-100 cursor-not-allowed text-gray-500' : 'bg-white'}`}
              value={formData.shippingSameAsCurrent ? formData.currentAddress : (formData.shippingAddress || '')}
              onChange={(e) => setField('shippingAddress', e.target.value)}
              disabled={formData.shippingSameAsCurrent}
            />
          </Field>
          <div className="col-span-12">
            <ThailandAddressSelector 
              provinceId={formData.shippingSameAsCurrent ? formData.currentProvinceId : formData.shippingProvinceId}
              amphureId={formData.shippingSameAsCurrent ? formData.currentAmphureId : formData.shippingAmphureId}
              districtId={formData.shippingSameAsCurrent ? formData.currentDistrictId : formData.shippingDistrictId}
              zipCode={formData.shippingSameAsCurrent ? formData.currentZipCode : formData.shippingZipCode}
              onChange={(data) => {
                setField('shippingProvinceId', data.provinceId);
                setField('shippingAmphureId', data.amphureId);
                setField('shippingDistrictId', data.districtId);
                setField('shippingZipCode', data.zipCode);
              }}
              disabled={readOnly || formData.shippingSameAsCurrent}
            />
          </div>
        </div>
      </div>

      {/* Registered Address */}
      <div className="space-y-4 pt-6 border-t border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">ที่อยู่ตามทะเบียนบ้าน</SectionTitle>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
              checked={formData.registeredSameAsCurrent}
              onChange={(e) => setField('registeredSameAsCurrent', e.target.checked)}
            />
            <span className="text-sm text-gray-600">ใช้ที่อยู่ปัจจุบัน</span>
          </label>
        </div>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ที่อยู่ตามทะเบียนบ้าน (บ้านเลขที่, ซอย, ถนน)" className="col-span-12" required={!formData.registeredSameAsCurrent}>
            <textarea
              className={`w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 min-h-[80px] ${formData.registeredSameAsCurrent ? 'bg-gray-100 cursor-not-allowed text-gray-500' : 'bg-white'}`}
              value={formData.registeredSameAsCurrent ? formData.currentAddress : (formData.registeredAddress || '')}
              onChange={(e) => setField('registeredAddress', e.target.value)}
              disabled={formData.registeredSameAsCurrent}
            />
          </Field>
          <div className="col-span-12">
            <ThailandAddressSelector 
              provinceId={formData.registeredSameAsCurrent ? formData.currentProvinceId : formData.registeredProvinceId}
              amphureId={formData.registeredSameAsCurrent ? formData.currentAmphureId : formData.registeredAmphureId}
              districtId={formData.registeredSameAsCurrent ? formData.currentDistrictId : formData.registeredDistrictId}
              zipCode={formData.registeredSameAsCurrent ? formData.currentZipCode : formData.registeredZipCode}
              onChange={(data) => {
                setField('registeredProvinceId', data.provinceId);
                setField('registeredAmphureId', data.amphureId);
                setField('registeredDistrictId', data.districtId);
                setField('registeredZipCode', data.zipCode);
              }}
              disabled={readOnly || formData.registeredSameAsCurrent}
            />
          </div>
        </div>
      </div>

    </fieldset>
  );
};
