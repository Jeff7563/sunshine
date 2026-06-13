import React, { useState } from 'react';
import { SectionTitle } from '@/components/data-display/Typography';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';

// Mock Data
const mockGroups = [
  { id: 1, groupCode: 'G01', groupName: 'กลุ่มลูกค้าทั่วไป' },
  { id: 2, groupCode: 'G02', groupName: 'กลุ่มลูกค้า VIP' },
  { id: 3, groupCode: 'G03', groupName: 'กลุ่มลูกค้าองค์กร' },
];

const mockGrades = [
  { id: 1, grade: 'A', gradeName: 'ลูกค้าชั้นดีเยี่ยม' },
  { id: 2, grade: 'B', gradeName: 'ลูกค้าชั้นดี' },
  { id: 3, grade: 'C', gradeName: 'ลูกค้าทั่วไป' },
];

const mockDistricts = [
  { id: 1, districtCode: 'D01', districtName: 'บางกะปิ' },
  { id: 2, districtCode: 'D02', districtName: 'ลาดพร้าว' },
  { id: 3, districtCode: 'D03', districtName: 'จตุจักร' },
];

const mockProvinces = [
  { id: 1, provinceCode: 'BKK', provinceName: 'กรุงเทพมหานคร' },
  { id: 2, provinceCode: 'NBI', provinceName: 'นนทบุรี' },
  { id: 3, provinceCode: 'CRI', provinceName: 'เชียงราย' },
];

export const CustomerGroupSearch: React.FC = () => {
  const [formData, setFormData] = useState({
    groupCode: '',
    groupName: '',
    grade: '',
    gradeName: '',
    subDistrict: '',
    districtCode: '',
    districtName: '',
    provinceCode: '',
    provinceName: ''
  });

  const [activeLookup, setActiveLookup] = useState<'group' | 'grade' | 'district' | 'province' | null>(null);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
            <label className="mb-1.5 block text-xs font-bold text-gray-500 uppercase px-0.5 tracking-wide">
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
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-600 outline-none h-[42px]" 
                  readOnly 
                  value={formData.groupName} 
                  placeholder="ชื่อกลุ่มลูกค้า..."
                />
              </div>
            </div>
          </div>

          {/* เกรด */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-bold text-gray-500 uppercase px-0.5 tracking-wide">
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
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-600 outline-none h-[42px]" 
                  readOnly 
                  value={formData.gradeName} 
                  placeholder="รายละเอียดเกรด..."
                />
              </div>
            </div>
          </div>

          {/* ตำบล */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-bold text-gray-500 uppercase px-0.5 tracking-wide">
              ตำบล
            </label>
            <input 
              type="text" 
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all h-[42px]" 
              value={formData.subDistrict} 
              onChange={(e) => handleChange('subDistrict', e.target.value)}
              placeholder="ระบุตำบล..."
            />
          </div>

          {/* รหัสอำเภอ */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-bold text-gray-500 uppercase px-0.5 tracking-wide">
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
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-600 outline-none h-[42px]" 
                  readOnly 
                  value={formData.districtName} 
                  placeholder="ชื่ออำเภอ..."
                />
              </div>
            </div>
          </div>

          {/* รหัสจังหวัด */}
          <div className="col-span-1">
            <label className="mb-1.5 block text-xs font-bold text-gray-500 uppercase px-0.5 tracking-wide">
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
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-600 outline-none h-[42px]" 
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
          { key: 'groupCode', label: 'รหัสกลุ่มลูกค้า', width: '30%' },
          { key: 'groupName', label: 'ชื่อกลุ่มลูกค้า' }
        ]}
        data={mockGroups}
        onSelect={(row) => {
          handleChange('groupCode', row.groupCode);
          handleChange('groupName', row.groupName);
        }}
      />

      <LookupModal
        open={activeLookup === 'grade'}
        onClose={() => setActiveLookup(null)}
        title="ค้นหาเกรด"
        columns={[
          { key: 'grade', label: 'เกรด', width: '30%' },
          { key: 'gradeName', label: 'รายละเอียด' }
        ]}
        data={mockGrades}
        onSelect={(row) => {
          handleChange('grade', row.grade);
          handleChange('gradeName', row.gradeName);
        }}
      />

      <LookupModal
        open={activeLookup === 'district'}
        onClose={() => setActiveLookup(null)}
        title="ค้นหาอำเภอ"
        columns={[
          { key: 'districtCode', label: 'รหัสอำเภอ', width: '30%' },
          { key: 'districtName', label: 'ชื่ออำเภอ' }
        ]}
        data={mockDistricts}
        onSelect={(row) => {
          handleChange('districtCode', row.districtCode);
          handleChange('districtName', row.districtName);
        }}
      />

      <LookupModal
        open={activeLookup === 'province'}
        onClose={() => setActiveLookup(null)}
        title="ค้นหาจังหวัด"
        columns={[
          { key: 'provinceCode', label: 'รหัสจังหวัด', width: '30%' },
          { key: 'provinceName', label: 'ชื่อจังหวัด' }
        ]}
        data={mockProvinces}
        onSelect={(row) => {
          handleChange('provinceCode', row.provinceCode);
          handleChange('provinceName', row.provinceName);
        }}
      />
    </>
  );
};
