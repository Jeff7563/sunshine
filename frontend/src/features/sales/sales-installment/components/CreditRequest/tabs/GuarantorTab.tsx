import React from 'react';
import { FormField as Field } from '@/components/forms';
import { Button } from '@/components';
import { TbIdBadge } from 'react-icons/tb';

export const GuarantorTab = ({ formState, mocks }: any) => {
  const { formData, setField } = formState;
  const inputCls = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500";

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Guarantor ID Info */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <TbIdBadge className="text-orange-500" size={18} />
            ข้อมูลผู้ค้ำประกัน (ตามบัตรประชาชน)
          </h3>
          <Button variant="primary" size="sm" icon={TbIdBadge} onClick={() => alert('Mock: เสียบบัตรประชาชนผู้ค้ำประกัน')}>
            อ่านบัตรประชาชนผู้ค้ำ
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="เลขบัตรประชาชน" className="col-span-12 md:col-span-4">
            <input className={inputCls} value={formData.guarantorIdCard || ''} onChange={(e) => setField('guarantorIdCard', e.target.value)} />
          </Field>
          <Field label="คำนำหน้า" className="col-span-12 md:col-span-2">
            <input className={inputCls} value={formData.guarantorPrefix || ''} onChange={(e) => setField('guarantorPrefix', e.target.value)} />
          </Field>
          <Field label="ชื่อ" className="col-span-12 md:col-span-3">
            <input className={inputCls} value={formData.guarantorFirstName || ''} onChange={(e) => setField('guarantorFirstName', e.target.value)} />
          </Field>
          <Field label="นามสกุล" className="col-span-12 md:col-span-3">
            <input className={inputCls} value={formData.guarantorLastName || ''} onChange={(e) => setField('guarantorLastName', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="ที่อยู่ตามบัตร" className="col-span-12 md:col-span-12">
            <input className={inputCls} value={formData.guarantorAddress || ''} onChange={(e) => setField('guarantorAddress', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="เบอร์โทร 1" className="col-span-12 md:col-span-4">
            <input className={inputCls} value={formData.guarantorTel1 || ''} onChange={(e) => setField('guarantorTel1', e.target.value)} />
          </Field>
          <Field label="สถานภาพ" className="col-span-12 md:col-span-4">
            <select className={inputCls} value={formData.guarantorMaritalStatus || ''} onChange={(e) => setField('guarantorMaritalStatus', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="single">โสด</option>
              <option value="married">สมรส</option>
              <option value="divorced">หย่าร้าง</option>
              <option value="widowed">หม้าย</option>
            </select>
          </Field>
          <Field label="ความสัมพันธ์กับผู้ซื้อ" className="col-span-12 md:col-span-4">
            <select className={inputCls} value={formData.guarantorRelation || ''} onChange={(e) => setField('guarantorRelation', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="parent">บิดา/มารดา</option>
              <option value="sibling">พี่/น้อง</option>
              <option value="relative">ญาติ</option>
              <option value="friend">เพื่อน</option>
              <option value="colleague">เพื่อนร่วมงาน</option>
              <option value="other">อื่นๆ</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Guarantor Address */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ที่อยู่ปัจจุบันของผู้ค้ำประกัน</h3>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ที่อยู่ปัจจุบัน" className="col-span-12">
              <textarea className={`${inputCls} min-h-[80px]`} value={formData.guarantorCurrentAddress || ''} onChange={(e) => setField('guarantorCurrentAddress', e.target.value)} />
            </Field>
            <Field label="ลักษณะที่อยู่อาศัย" className="col-span-12">
              <select className={inputCls} value={formData.guarantorHousingType || ''} onChange={(e) => setField('guarantorHousingType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="own">บ้านตนเอง</option>
                <option value="parent">บ้านบิดามารดา</option>
                <option value="rent">บ้านเช่า / หอพัก</option>
                <option value="welfare">บ้านสวัสดิการ / แฟลต</option>
              </select>
            </Field>
          </div>
        </div>

        {/* Guarantor Occupation */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">อาชีพหลักของผู้ค้ำประกัน</h3>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ชื่ออาชีพ" className="col-span-12 md:col-span-6">
              <input className={inputCls} value={formData.guarantorOccName || ''} onChange={(e) => setField('guarantorOccName', e.target.value)} />
            </Field>
            <Field label="รายได้ต่อเดือน" className="col-span-12 md:col-span-6">
              <input type="number" className={inputCls} value={formData.guarantorIncome || ''} onChange={(e) => setField('guarantorIncome', e.target.value)} />
            </Field>
            <Field label="สถานที่ทำงาน" className="col-span-12">
              <input className={inputCls} value={formData.guarantorWorkplace || ''} onChange={(e) => setField('guarantorWorkplace', e.target.value)} />
            </Field>
            <Field label="ประเภทที่ดิน" className="col-span-12 md:col-span-6">
              <select className={inputCls} value={formData.guarantorLandType || ''} onChange={(e) => setField('guarantorLandType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="own">ตัวเอง</option>
                <option value="rent">เช่า</option>
              </select>
            </Field>
            <Field label="จำนวน (ไร่)" className="col-span-12 md:col-span-6">
              <input type="number" className={inputCls} value={formData.guarantorLandArea || ''} onChange={(e) => setField('guarantorLandArea', e.target.value)} />
            </Field>
          </div>
        </div>
      </div>

    </div>
  );
};
