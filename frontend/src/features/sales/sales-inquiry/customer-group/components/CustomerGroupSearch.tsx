import React, { useState, useEffect } from 'react';
import { SectionTitle } from '@/components/data-display/Typography';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { useCtmGroup, useCtmGrade } from '@/regionAPI/ctm';
import { useThailandGeography } from '@/regionAPI/th';

export interface CustomerGroupSearchForm {
  groupCode: string;
  groupName: string;
  grade: string;
  gradeName: string;
  subDistrict: string;
  districtCode: string;
  districtName: string;
  provinceCode: string;
  provinceName: string;
}

export const emptyCustomerGroupSearchForm: CustomerGroupSearchForm = {
  groupCode: '',
  groupName: '',
  grade: '',
  gradeName: '',
  subDistrict: '',
  districtCode: '',
  districtName: '',
  provinceCode: '',
  provinceName: ''
};

interface CustomerGroupSearchProps {
  value: CustomerGroupSearchForm;
  onChange: (value: CustomerGroupSearchForm) => void;
}

export const CustomerGroupSearch: React.FC<CustomerGroupSearchProps> = ({ value: formData, onChange }) => {
  const { data: groups } = useCtmGroup();
  const { data: grades } = useCtmGrade();
  const { provinces, amphures, loadProvinces, loadAmphures } = useThailandGeography();

  const [activeLookup, setActiveLookup] = useState<'group' | 'grade' | 'district' | 'province' | null>(null);
  const [selectedProvinceId, setSelectedProvinceId] = useState<number>(0);

  useEffect(() => {
    loadProvinces();
  }, [loadProvinces]);

  // โหลดอำเภอเมื่อเปิด modal ค้นหาอำเภอ (0 = ไม่กรองจังหวัด → ได้ทั้งหมด)
  useEffect(() => {
    if (activeLookup === 'district') {
      loadAmphures(selectedProvinceId);
    }
  }, [activeLookup, selectedProvinceId, loadAmphures]);

  const handleChange = (field: keyof CustomerGroupSearchForm, val: string) => {
    onChange({ ...formData, [field]: val });
  };

  return (
    <>
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm shadow-primary-100/50 mb-6">
        <SectionTitle className="mb-4 text-gray-800 border-b border-gray-100 pb-2">
          เงื่อนไขการค้นหา
        </SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-8">

          {/* รหัสกลุ่มลูกค้า */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
              รหัสกลุ่มลูกค้า
            </label>
            <div className="flex gap-2">
              <div className="w-1/3">
                <LookupField
                  label="รหัสกลุ่มลูกค้า"
                  hideLabel
                  value={formData.groupCode}
                  onClick={() => setActiveLookup('group')}
                  placeholder="ค้นหากลุ่มลูกค้า..."
                />
              </div>
              <div className="w-2/3">
                <input
                  type="text"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none h-[42px]"
                  readOnly
                  value={formData.groupName}
                  placeholder="ชื่อกลุ่มลูกค้า..."
                />
              </div>
            </div>
          </div>

          {/* เกรด */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
              เกรด
            </label>
            <div className="flex gap-2">
              <div className="w-1/3">
                <LookupField
                  label="เกรด"
                  hideLabel
                  value={formData.grade}
                  onClick={() => setActiveLookup('grade')}
                  placeholder="ค้นหาเกรด..."
                />
              </div>
              <div className="w-2/3">
                <input
                  type="text"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none h-[42px]"
                  readOnly
                  value={formData.gradeName}
                  placeholder="รายละเอียดเกรด..."
                />
              </div>
            </div>
          </div>

          {/* ตำบล */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
              ตำบล
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-normal text-gray-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all h-[42px]"
              value={formData.subDistrict}
              onChange={(e) => handleChange('subDistrict', e.target.value)}
              placeholder="ระบุตำบล..."
            />
          </div>

          {/* รหัสอำเภอ */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
              รหัสอำเภอ
            </label>
            <div className="flex gap-2">
              <div className="w-1/3">
                <LookupField
                  label="รหัสอำเภอ"
                  hideLabel
                  value={formData.districtCode}
                  onClick={() => setActiveLookup('district')}
                  placeholder="ค้นหาอำเภอ..."
                />
              </div>
              <div className="w-2/3">
                <input
                  type="text"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none h-[42px]"
                  readOnly
                  value={formData.districtName}
                  placeholder="ชื่ออำเภอ..."
                />
              </div>
            </div>
          </div>

          {/* รหัสจังหวัด */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
              รหัสจังหวัด
            </label>
            <div className="flex gap-2">
              <div className="w-1/3">
                <LookupField
                  label="รหัสจังหวัด"
                  hideLabel
                  value={formData.provinceCode}
                  onClick={() => setActiveLookup('province')}
                  placeholder="ค้นหาจังหวัด..."
                />
              </div>
              <div className="w-2/3">
                <input
                  type="text"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none h-[42px]"
                  readOnly
                  value={formData.provinceName}
                  placeholder="ชื่อจังหวัด..."
                />
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal
        open={activeLookup === 'group'}
        onClose={() => setActiveLookup(null)}
        title="ค้นหากลุ่มลูกค้า"
        columns={[
          { key: 'code', label: 'รหัสกลุ่มลูกค้า', width: '30%' },
          { key: 'name', label: 'ชื่อกลุ่มลูกค้า' }
        ]}
        data={groups}
        onSelect={(row) => {
          onChange({ ...formData, groupCode: row.code, groupName: row.name });
        }}
      />

      <LookupModal
        open={activeLookup === 'grade'}
        onClose={() => setActiveLookup(null)}
        title="ค้นหาเกรด"
        columns={[
          { key: 'code', label: 'เกรด', width: '30%' },
          { key: 'name', label: 'รายละเอียด' }
        ]}
        data={grades}
        onSelect={(row) => {
          onChange({ ...formData, grade: row.code, gradeName: row.name });
        }}
      />

      <LookupModal
        open={activeLookup === 'district'}
        onClose={() => setActiveLookup(null)}
        title="ค้นหาอำเภอ"
        columns={[
          { key: 'amphures_id', label: 'รหัสอำเภอ', width: '30%' },
          { key: 'name_th', label: 'ชื่ออำเภอ' }
        ]}
        data={amphures}
        onSelect={(row) => {
          onChange({ ...formData, districtCode: String(row.amphures_id), districtName: row.name_th });
        }}
      />

      <LookupModal
        open={activeLookup === 'province'}
        onClose={() => setActiveLookup(null)}
        title="ค้นหาจังหวัด"
        columns={[
          { key: 'provinces_id', label: 'รหัสจังหวัด', width: '30%' },
          { key: 'name_th', label: 'ชื่อจังหวัด' }
        ]}
        data={provinces}
        onSelect={(row) => {
          setSelectedProvinceId(row.provinces_id);
          onChange({
            ...formData,
            provinceCode: String(row.provinces_id),
            provinceName: row.name_th,
            // เปลี่ยนจังหวัด → ล้างอำเภอที่เคยเลือกไว้
            districtCode: '',
            districtName: ''
          });
        }}
      />
    </>
  );
};
