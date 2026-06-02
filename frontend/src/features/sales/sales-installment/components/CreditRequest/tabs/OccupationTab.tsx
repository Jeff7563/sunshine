import React from 'react';
import { FormField as Field } from '@/components/forms';

export const OccupationTab = ({ formState, mocks }: any) => {
  const { formData, setField } = formState;
  const inputCls = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500";

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Primary Occupation */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">อาชีพหลัก</h3>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ชื่ออาชีพ" className="col-span-12 md:col-span-4" required>
            <input className={inputCls} value={formData.primaryOccName || ''} onChange={(e) => setField('primaryOccName', e.target.value)} />
          </Field>
          <Field label="ประเภทรายได้" className="col-span-12 md:col-span-4" required>
            <select className={inputCls} value={formData.primaryOccType || ''} onChange={(e) => setField('primaryOccType', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="salary">เงินเดือน</option>
              <option value="business">ธุรกิจส่วนตัว</option>
              <option value="freelance">รับจ้างทั่วไป/อิสระ</option>
            </select>
          </Field>
          <Field label="รายได้ต่อเดือน" className="col-span-12 md:col-span-4" required>
            <input type="number" className={inputCls} value={formData.primaryOccIncome || ''} onChange={(e) => setField('primaryOccIncome', e.target.value)} />
          </Field>
          <Field label="อายุงาน (ปี)" className="col-span-6 md:col-span-2" required>
            <input type="number" className={inputCls} value={formData.primaryOccYears || ''} onChange={(e) => setField('primaryOccYears', e.target.value)} />
          </Field>
          <Field label="อายุงาน (เดือน)" className="col-span-6 md:col-span-2" required>
            <input type="number" className={inputCls} value={formData.primaryOccMonths || ''} onChange={(e) => setField('primaryOccMonths', e.target.value)} />
          </Field>
          <Field label="สถานที่ทำงาน" className="col-span-12 md:col-span-5" required>
            <input className={inputCls} value={formData.primaryOccWorkplace || ''} onChange={(e) => setField('primaryOccWorkplace', e.target.value)} />
          </Field>
          <Field label="เบอร์โทรที่ทำงาน" className="col-span-12 md:col-span-3">
            <input className={inputCls} value={formData.primaryOccTel || ''} onChange={(e) => setField('primaryOccTel', e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Secondary Occupation */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">อาชีพเสริม</h3>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ชื่ออาชีพ" className="col-span-12 md:col-span-4">
            <input className={inputCls} value={formData.secondaryOccName || ''} onChange={(e) => setField('secondaryOccName', e.target.value)} />
          </Field>
          <Field label="ประเภทรายได้" className="col-span-12 md:col-span-4">
            <select className={inputCls} value={formData.secondaryOccType || ''} onChange={(e) => setField('secondaryOccType', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="salary">เงินเดือน</option>
              <option value="business">ธุรกิจส่วนตัว</option>
              <option value="freelance">รับจ้างทั่วไป/อิสระ</option>
            </select>
          </Field>
          <Field label="รายได้ต่อเดือน" className="col-span-12 md:col-span-4">
            <input type="number" className={inputCls} value={formData.secondaryOccIncome || ''} onChange={(e) => setField('secondaryOccIncome', e.target.value)} />
          </Field>
          <Field label="อายุงาน (ปี)" className="col-span-6 md:col-span-2">
            <input type="number" className={inputCls} value={formData.secondaryOccYears || ''} onChange={(e) => setField('secondaryOccYears', e.target.value)} />
          </Field>
          <Field label="อายุงาน (เดือน)" className="col-span-6 md:col-span-2">
            <input type="number" className={inputCls} value={formData.secondaryOccMonths || ''} onChange={(e) => setField('secondaryOccMonths', e.target.value)} />
          </Field>
          <Field label="สถานที่ทำงาน" className="col-span-12 md:col-span-5">
            <input className={inputCls} value={formData.secondaryOccWorkplace || ''} onChange={(e) => setField('secondaryOccWorkplace', e.target.value)} />
          </Field>
          <Field label="เบอร์โทรที่ทำงาน" className="col-span-12 md:col-span-3">
            <input className={inputCls} value={formData.secondaryOccTel || ''} onChange={(e) => setField('secondaryOccTel', e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Income Summary & Assets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">รายได้และค่าใช้จ่ายอื่นๆ</h3>
          <div className="space-y-4">
            <Field label="รายได้อื่นๆ (ระบุรายละเอียด)" className="w-full">
              <input className={inputCls} value={formData.otherIncomeDetails || ''} onChange={(e) => setField('otherIncomeDetails', e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="รวมรายได้ (บาท/เดือน)" className="w-full text-green-600">
                <input type="number" className={`${inputCls} font-bold text-green-700 bg-green-50`} value={formData.totalIncome || ''} onChange={(e) => setField('totalIncome', e.target.value)} />
              </Field>
              <Field label="รวมรายจ่าย (บาท/เดือน)" className="w-full text-red-600">
                <input type="number" className={`${inputCls} font-bold text-red-700 bg-red-50`} value={formData.totalExpense || ''} onChange={(e) => setField('totalExpense', e.target.value)} />
              </Field>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">หลักทรัพย์ / ที่ดิน</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-4">
              <Field label="ประเภทที่ดิน" className="col-span-12 md:col-span-6">
                <select className={inputCls} value={formData.landType || ''} onChange={(e) => setField('landType', e.target.value)}>
                  <option value="">เลือก...</option>
                  <option value="own">ตัวเอง</option>
                  <option value="rent">เช่า</option>
                </select>
              </Field>
              <Field label="จำนวน (ไร่)" className="col-span-12 md:col-span-6">
                <input type="number" className={inputCls} value={formData.landArea || ''} onChange={(e) => setField('landArea', e.target.value)} />
              </Field>
            </div>
            <div className="grid grid-cols-12 gap-4">
              <Field label="สมุดเกษตรกร" className="col-span-12">
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="farmerBook" value="yes" checked={formData.hasFarmerBook === 'yes'} onChange={() => setField('hasFarmerBook', 'yes')} />
                    <span className="text-sm">มี</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="farmerBook" value="no" checked={formData.hasFarmerBook === 'no'} onChange={() => setField('hasFarmerBook', 'no')} />
                    <span className="text-sm">ไม่มี</span>
                  </label>
                </div>
              </Field>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
