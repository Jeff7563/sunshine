import React, { useEffect, useState } from 'react';
import { useThailandGeography } from '@/regionAPI/th/queries';
import { FormField as Field } from '@/components/forms';
import LookupField from './LookupField';
import LookupModal from './LookupModal';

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

  const handleProvinceChange = (val: string | number) => {
    onChange({ provinceId: Number(val) || undefined, amphureId: undefined, districtId: undefined, zipCode: '' });
  };

  const handleAmphureChange = (val: string | number) => {
    onChange({ provinceId, amphureId: Number(val) || undefined, districtId: undefined, zipCode: '' });
  };

  const handleDistrictChange = (val: string | number) => {
    const selectedDistrict = districts.find(d => d.districts_id === Number(val));
    onChange({
      provinceId,
      amphureId,
      districtId: Number(val) || undefined,
      zipCode: selectedDistrict?.zip_code || ''
    });
  };

  const [browseModal, setBrowseModal] = useState<'province' | 'amphure' | 'district' | null>(null);

  return (
    <div className="grid grid-cols-12 gap-4 mt-2">
      <div className="col-span-12 md:col-span-3">
        <LookupField
          label="จังหวัด"
          value={provinceId ?? ''}
          onChange={handleProvinceChange}
          onClick={() => setBrowseModal('province')}
          disabled={disabled}
          placeholder="พิมพ์ค้นหาจังหวัด..."
          options={provinces.map(p => ({ value: p.provinces_id, label: p.name_th }))}
        />
      </div>
      <div className="col-span-12 md:col-span-3">
        <LookupField
          label="อำเภอ/เขต"
          value={amphureId ?? ''}
          onChange={handleAmphureChange}
          onClick={() => setBrowseModal('amphure')}
          disabled={disabled || !provinceId}
          placeholder="พิมพ์ค้นหาอำเภอ..."
          options={amphures.map(a => ({ value: a.amphures_id, label: a.name_th }))}
        />
      </div>
      <div className="col-span-12 md:col-span-3">
        <LookupField
          label="ตำบล/แขวง"
          value={districtId ?? ''}
          onChange={handleDistrictChange}
          onClick={() => setBrowseModal('district')}
          disabled={disabled || !amphureId}
          placeholder="พิมพ์ค้นหาตำบล..."
          options={districts.map(d => ({ value: d.districts_id, label: d.name_th }))}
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

      <LookupModal
        open={browseModal === 'province'}
        title="เลือกจังหวัด"
        columns={[{ key: 'name_th', label: 'จังหวัด' }]}
        data={provinces}
        onSelect={(row) => { handleProvinceChange(row.provinces_id); setBrowseModal(null); }}
        onClose={() => setBrowseModal(null)}
        selectOnRowClick
      />
      <LookupModal
        open={browseModal === 'amphure'}
        title="เลือกอำเภอ/เขต"
        columns={[{ key: 'name_th', label: 'อำเภอ/เขต' }]}
        data={amphures}
        onSelect={(row) => { handleAmphureChange(row.amphures_id); setBrowseModal(null); }}
        onClose={() => setBrowseModal(null)}
        selectOnRowClick
      />
      <LookupModal
        open={browseModal === 'district'}
        title="เลือกตำบล/แขวง"
        columns={[{ key: 'name_th', label: 'ตำบล/แขวง' }, { key: 'zip_code', label: 'รหัสไปรษณีย์' }]}
        data={districts}
        onSelect={(row) => { handleDistrictChange(row.districts_id); setBrowseModal(null); }}
        onClose={() => setBrowseModal(null)}
        selectOnRowClick
      />
    </div>
  );
};
