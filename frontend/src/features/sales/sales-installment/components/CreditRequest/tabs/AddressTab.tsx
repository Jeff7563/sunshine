import { SectionTitle } from '@/components';

import { FormField as Field, InputField, LookupField, ThailandAddressSelector } from '@/components/forms';

export const AddressTab = ({ formState, setModalOpen, mocks, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>

      {/* Current Address */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ที่อยู่ปัจจุบัน</SectionTitle>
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
          <Field label="Latitude" className="col-span-12 md:col-span-3">
            <InputField hideLabel value={formData.currentAddressLat || ''} onChange={(e) => setField('currentAddressLat', e.target.value)} placeholder="เช่น 13.7563" />
          </Field>
          <Field label="Longitude" className="col-span-12 md:col-span-3">
            <InputField hideLabel value={formData.currentAddressLng || ''} onChange={(e) => setField('currentAddressLng', e.target.value)} placeholder="เช่น 100.5018" />
          </Field>
          <Field label="สถานที่สำคัญ" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.currentAddressLandmark || ''} onChange={(e) => setField('currentAddressLandmark', e.target.value)} />
          </Field>
          <Field label="ลักษณะที่อยู่อาศัย" className="col-span-12 md:col-span-6" required>
            <LookupField label="" value={formData.housingType} placeholder="เลือกลักษณะที่อยู่อาศัย" onClick={() => setModalOpen?.('housingType', true)} />
          </Field>
        </div>
      </div>

      {/* Shipping Address */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800">ที่อยู่จัดส่งเอกสาร</SectionTitle>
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
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800">ที่อยู่ตามทะเบียนบ้าน</SectionTitle>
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
