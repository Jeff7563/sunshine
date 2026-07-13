import React, { useEffect } from 'react';
import { useThailandGeography } from '@/regionAPI/th/queries';
import { FormField as Field, SelectField } from '@/components/forms';

interface ThailandAddressSelectorProps {
  provinceId?: number;
  amphureId?: number;
  districtId?: number;
  zipCode?: string;
  onChange: (data: { provinceId?: number; amphureId?: number; districtId?: number; zipCode?: string }) => void;
  disabled?: boolean;
}

export const ThailandAddressSelector: React.FC<ThailandAddressSelectorProps> = ({
  provinceId,
  amphureId,
  districtId,
  zipCode,
  onChange,
  disabled
}) => {
  const {
    provinces,
    amphures,
    districts,
    loadProvinces,
    loadAmphures,
    loadDistricts
  } = useThailandGeography();

  // Load provinces on mount
  useEffect(() => {
    loadProvinces();
  }, [loadProvinces]);

  // Load amphures when province changes
  useEffect(() => {
    if (provinceId) {
      loadAmphures(provinceId);
    }
  }, [provinceId, loadAmphures]);

  // Load districts when amphure changes
  useEffect(() => {
    if (amphureId) {
      loadDistricts(amphureId);
    }
  }, [amphureId, loadDistricts]);

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = Number(e.target.value) || undefined;
    onChange({ provinceId: val, amphureId: undefined, districtId: undefined, zipCode: '' });
  };

  const handleAmphureChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = Number(e.target.value) || undefined;
    onChange({ provinceId, amphureId: val, districtId: undefined, zipCode: '' });
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = Number(e.target.value) || undefined;
    const selectedDistrict = districts.find(d => d.districts_id === val);
    onChange({ 
      provinceId, 
      amphureId, 
      districtId: val, 
      zipCode: selectedDistrict?.zip_code || '' 
    });
  };

  return (
    <div className="grid grid-cols-12 gap-4 mt-2">
      <div className="col-span-12 md:col-span-3">
        <SelectField
          label="จังหวัด"
          value={provinceId || ''}
          onChange={handleProvinceChange}
          disabled={disabled}
          options={[
            { value: '', label: '-- เลือกจังหวัด --' },
            ...provinces.map(p => ({ value: String(p.provinces_id), label: p.name_th }))
          ]}
        />
      </div>
      <div className="col-span-12 md:col-span-3">
        <SelectField
          label="อำเภอ/เขต"
          value={amphureId || ''}
          onChange={handleAmphureChange}
          disabled={disabled || !provinceId}
          options={[
            { value: '', label: '-- เลือกอำเภอ --' },
            ...amphures.map(a => ({ value: String(a.amphures_id), label: a.name_th }))
          ]}
        />
      </div>
      <div className="col-span-12 md:col-span-3">
        <SelectField
          label="ตำบล/แขวง"
          value={districtId || ''}
          onChange={handleDistrictChange}
          disabled={disabled || !amphureId}
          options={[
            { value: '', label: '-- เลือกตำบล --' },
            ...districts.map(d => ({ value: String(d.districts_id), label: d.name_th }))
          ]}
        />
      </div>
      <div className="col-span-12 md:col-span-3">
        <Field label="รหัสไปรษณีย์">
          <input
            type="text"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-gray-50 text-gray-500"
            value={zipCode || ''}
            readOnly
            disabled={disabled}
            placeholder="รหัสไปรษณีย์"
          />
        </Field>
      </div>
    </div>
  );
};
