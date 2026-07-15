import { SectionTitle } from '@/components';
import { FormField as Field, InputField, LookupField, ThailandAddressSelector } from '@/components/forms';
import { TbPlus, TbTrash } from 'react-icons/tb';
import { UnitInput } from '../../../../components/SalesUI';

// list เดียวกับ CreditLookupModals.tsx (OCCUPATION_OPTIONS/INCOME_TYPE_OPTIONS)
// คงไว้เป็น local const เพราะไฟล์ต้นทางไม่ได้ export
const OCCUPATION_OPTIONS = [
  { code: 'EMP', name: 'พนักงานบริษัท' },
  { code: 'GOV', name: 'ข้าราชการ/รัฐวิสาหกิจ' },
  { code: 'OWN', name: 'ธุรกิจส่วนตัว' },
  { code: 'FRE', name: 'อาชีพอิสระ' },
  { code: 'STU', name: 'นักศึกษา' },
  { code: 'OTH', name: 'อื่นๆ' },
];
const INCOME_TYPE_OPTIONS = [
  { code: 'monthly', name: 'รายเดือน' },
  { code: 'yearly', name: 'รายปี' },
];

export const OccupationTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Primary Occupation */}
      <div className="space-y-4">
        <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 mb-4">อาชีพหลัก</SectionTitle>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ชื่ออาชีพ" className="col-span-12 md:col-span-4" required>
            <LookupField
              label=""
              value={formData.primaryOccName}
              onChange={(val: string | number) => setField('primaryOccName', String(val))}
              placeholder="พิมพ์ค้นหาอาชีพ..."
              options={OCCUPATION_OPTIONS.map((o) => ({ value: o.name, label: o.name }))}
              onClick={() => setModalOpen?.('primaryOccName', true)}
            />
          </Field>
          {(formData.primaryOccName === 'อื่นๆ' || formData.primaryOccName === 'ธุรกิจส่วนตัว') && (
            <Field label="รายละเอียดอาชีพหลัก" className="col-span-12 md:col-span-4" required>
              <InputField type="text" hideLabel value={formData.primaryOccDetails || ''} onChange={(e) => setField('primaryOccDetails', e.target.value)} placeholder="โปรดระบุรายละเอียดอาชีพ" />
            </Field>
          )}
          <Field label="ประเภทรายได้" className="col-span-12 md:col-span-4" required>
            <LookupField
              label=""
              value={formData.primaryOccType}
              onChange={(val: string | number) => setField('primaryOccType', String(val))}
              placeholder="พิมพ์ค้นหาประเภทรายได้..."
              options={INCOME_TYPE_OPTIONS.map((o) => ({ value: o.code, label: o.name }))}
              onClick={() => setModalOpen?.('primaryOccType', true)}
            />
          </Field>
          <Field label="รายได้" className="col-span-12 md:col-span-4" required>
            <UnitInput type="text" value={formData.primaryOccIncome || ''} onChange={(e) => setField('primaryOccIncome', e.target.value)} unit={formData.primaryOccType === 'yearly' ? "บาท/ปี" : "บาท/เดือน"} />
          </Field>
          <Field label="อายุงาน (ปี)" className="col-span-6 md:col-span-2">
            <InputField type="text" hideLabel value={formData.primaryOccYears || ''} onChange={(e) => setField('primaryOccYears', e.target.value)} />
          </Field>
          <Field label="อายุงาน (เดือน)" className="col-span-6 md:col-span-2">
            <InputField type="text" hideLabel value={formData.primaryOccMonths || ''} onChange={(e) => setField('primaryOccMonths', e.target.value)} />
          </Field>
          <Field label="เบอร์โทรที่ทำงาน" className="col-span-12 md:col-span-8">
            <InputField hideLabel value={formData.primaryOccTel || ''} onChange={(e) => setField('primaryOccTel', e.target.value)} />
          </Field>
          <div className="col-span-12 space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700">ที่อยู่สถานที่ทำงาน <span className="text-red-500">*</span></h4>
            <div className="grid grid-cols-12 gap-4">
              <Field label="ชื่อสถานที่ทำงาน / อาคาร / เลขที่ / ซอย / ถนน" className="col-span-12" required>
                <InputField hideLabel value={formData.primaryOccWorkplace || ''} onChange={(e) => setField('primaryOccWorkplace', e.target.value)} />
              </Field>
              <div className="col-span-12">
                <ThailandAddressSelector 
                  provinceId={formData.primaryOccWorkProvinceId}
                  amphureId={formData.primaryOccWorkAmphureId}
                  districtId={formData.primaryOccWorkDistrictId}
                  zipCode={formData.primaryOccWorkZipCode}
                  onChange={(data) => {
                    setField('primaryOccWorkProvinceId', data.provinceId);
                    setField('primaryOccWorkAmphureId', data.amphureId);
                    setField('primaryOccWorkDistrictId', data.districtId);
                    setField('primaryOccWorkZipCode', data.zipCode);
                  }}
                  disabled={readOnly}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Occupation */}
      <div className="space-y-4 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 mb-4">อาชีพเสริม</SectionTitle>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ชื่ออาชีพ" className="col-span-12 md:col-span-4">
            <LookupField
              label=""
              value={formData.secondaryOccName}
              onChange={(val: string | number) => setField('secondaryOccName', String(val))}
              placeholder="พิมพ์ค้นหาอาชีพ..."
              options={OCCUPATION_OPTIONS.map((o) => ({ value: o.name, label: o.name }))}
              onClick={() => setModalOpen?.('secondaryOccName', true)}
            />
          </Field>
          {(formData.secondaryOccName === 'อื่นๆ' || formData.secondaryOccName === 'ธุรกิจส่วนตัว') && (
            <Field label="รายละเอียดอาชีพรอง" className="col-span-12 md:col-span-4">
              <InputField type="text" hideLabel value={formData.secondaryOccDetails || ''} onChange={(e) => setField('secondaryOccDetails', e.target.value)} placeholder="โปรดระบุรายละเอียดอาชีพ" />
            </Field>
          )}
          <Field label="ประเภทรายได้" className="col-span-12 md:col-span-4">
            <LookupField
              label=""
              value={formData.secondaryOccType}
              onChange={(val: string | number) => setField('secondaryOccType', String(val))}
              placeholder="พิมพ์ค้นหาประเภทรายได้..."
              options={INCOME_TYPE_OPTIONS.map((o) => ({ value: o.code, label: o.name }))}
              onClick={() => setModalOpen?.('secondaryOccType', true)}
            />
          </Field>
          <Field label="รายได้" className="col-span-12 md:col-span-4">
            <UnitInput type="text" value={formData.secondaryOccIncome || ''} onChange={(e) => setField('secondaryOccIncome', e.target.value)} unit={formData.secondaryOccType === 'yearly' ? "บาท/ปี" : "บาท/เดือน"} />
          </Field>
          <Field label="อายุงาน (ปี)" className="col-span-6 md:col-span-2">
            <InputField type="text" hideLabel value={formData.secondaryOccYears || ''} onChange={(e) => setField('secondaryOccYears', e.target.value)} />
          </Field>
          <Field label="อายุงาน (เดือน)" className="col-span-6 md:col-span-2">
            <InputField type="text" hideLabel value={formData.secondaryOccMonths || ''} onChange={(e) => setField('secondaryOccMonths', e.target.value)} />
          </Field>
          <Field label="เบอร์โทรที่ทำงาน" className="col-span-12 md:col-span-8">
            <InputField hideLabel value={formData.secondaryOccTel || ''} onChange={(e) => setField('secondaryOccTel', e.target.value)} />
          </Field>
          <div className="col-span-12 space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700">ที่อยู่สถานที่ทำงาน <span className="text-red-500">*</span></h4>
            <div className="grid grid-cols-12 gap-4">
              <Field label="ชื่อสถานที่ทำงาน / อาคาร / เลขที่ / ซอย / ถนน" className="col-span-12" required={Boolean(formData.secondaryOccName)}>
                <InputField hideLabel value={formData.secondaryOccWorkplace || ''} onChange={(e) => setField('secondaryOccWorkplace', e.target.value)} />
              </Field>
              <div className="col-span-12">
                <ThailandAddressSelector 
                  provinceId={formData.secondaryOccWorkProvinceId}
                  amphureId={formData.secondaryOccWorkAmphureId}
                  districtId={formData.secondaryOccWorkDistrictId}
                  zipCode={formData.secondaryOccWorkZipCode}
                  onChange={(data) => {
                    setField('secondaryOccWorkProvinceId', data.provinceId);
                    setField('secondaryOccWorkAmphureId', data.amphureId);
                    setField('secondaryOccWorkDistrictId', data.districtId);
                    setField('secondaryOccWorkZipCode', data.zipCode);
                  }}
                  disabled={readOnly}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Income Summary & Assets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
        <div className="space-y-4">
          <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 mb-4">รายได้และค่าใช้จ่ายอื่นๆ</SectionTitle>
          <div className="space-y-4">
            <Field label="รายได้อื่นๆ (ระบุรายละเอียด)" className="w-full">
              <InputField hideLabel value={formData.otherIncomeDetails || ''} onChange={(e) => setField('otherIncomeDetails', e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="รวมรายได้" className="w-full text-green-600">
                <UnitInput type="text" className="!bg-green-50 !text-green-700 !font-bold" value={formData.totalIncome || ''} onChange={(e) => setField('totalIncome', e.target.value)} unit="บาท/เดือน" />
              </Field>
              <Field label="รวมรายจ่าย" className="w-full text-red-600">
                <UnitInput type="text" className="!bg-red-50 !text-red-700 !font-bold" value={formData.totalExpense || ''} onChange={(e) => setField('totalExpense', e.target.value)} unit="บาท/เดือน" />
              </Field>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">หลักทรัพย์ / ที่ดิน</SectionTitle>
            <button
              type="button"
              onClick={() => {
                const assets = formData.assets || [{}];
                setField('assets', [...assets, {}]);
              }}
              className="flex items-center gap-1 text-sm text-primary-600 font-semibold hover:text-primary-700 bg-primary-50 px-3 py-1 rounded-lg"
            >
              <TbPlus size={16} />
              เพิ่มสินทรัพย์
            </button>
          </div>

          {/* สมุดเกษตรกร แยกออกมาเป็นหมวดหลัก */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">สมุดเกษตรกร</span>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="farmerBookStatus" 
                  value="yes" 
                  checked={formData.hasFarmerBook === 'yes'} 
                  onChange={() => setField('hasFarmerBook', 'yes')} 
                  disabled={readOnly}
                />
                <span className="text-sm">มี</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="farmerBookStatus" 
                  value="no" 
                  checked={formData.hasFarmerBook === 'no'} 
                  onChange={() => setField('hasFarmerBook', 'no')} 
                  disabled={readOnly}
                />
                <span className="text-sm">ไม่มี</span>
              </label>
            </div>
          </div>
          
          {(formData.assets || [{}]).map((asset: any, index: number) => (
            <div key={index} className="space-y-4 p-4 border border-gray-100 rounded-lg bg-gray-50 relative">
              {(formData.assets || [{}]).length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const newAssets = formData.assets.filter((_: any, i: number) => i !== index);
                    setField('assets', newAssets);
                  }}
                  className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <TbTrash size={18} />
                </button>
              )}
              <SectionTitle as="h4" className="text-sm font-semibold text-gray-700">สินทรัพย์ที่ {index + 1}</SectionTitle>
              <div className="grid grid-cols-12 gap-4">
                <Field label="ประเภทที่ดิน (ตัวเอง/เช่า)" className="col-span-12 md:col-span-6">
                  <select 
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" 
                    value={asset.landType || ''} 
                    onChange={(e) => {
                      const newAssets = [...(formData.assets || [{}])];
                      newAssets[index] = { ...newAssets[index], landType: e.target.value };
                      setField('assets', newAssets);
                    }}
                  >
                    <option value="">เลือก...</option>
                    <option value="own">ตัวเอง</option>
                    <option value="rent">เช่า</option>
                  </select>
                </Field>
                <Field label="ประเภทโฉนด" className="col-span-12 md:col-span-6">
                  <select 
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" 
                    value={asset.deedType || ''} 
                    onChange={(e) => {
                      const newAssets = [...(formData.assets || [{}])];
                      newAssets[index] = { ...newAssets[index], deedType: e.target.value };
                      setField('assets', newAssets);
                    }}
                  >
                    <option value="">เลือกประเภทโฉนด...</option>
                    <option value="ns3k">โฉนด นส3ก</option>
                    <option value="krut_black">ครุฑดำ</option>
                    <option value="krut_green">ครุฑเขียว</option>
                    <option value="krut_red">ครุฑแดง</option>
                  </select>
                </Field>
                <Field label="จำนวน (ไร่)" className="col-span-12 md:col-span-6">
                  <UnitInput 
                    type="text" 
                    value={asset.landArea || ''} 
                    onChange={(e) => {
                      const newAssets = [...(formData.assets || [{}])];
                      newAssets[index] = { ...newAssets[index], landArea: e.target.value };
                      setField('assets', newAssets);
                    }} 
                    unit="ไร่" 
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </div>

    </fieldset>
  );
};
