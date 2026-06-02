import React from 'react';
import { FormField as Field } from '@/components/forms';

export const ContactTab = ({ formState, mocks }: any) => {
  const { formData, setField } = formState;
  const inputCls = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500";

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Primary Contacts */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ช่องทางติดต่ออื่นๆ</h3>
        <div className="grid grid-cols-12 gap-4">
          <Field label="Line ID" className="col-span-12 md:col-span-6">
            <input className={inputCls} value={formData.lineId || ''} onChange={(e) => setField('lineId', e.target.value)} />
          </Field>
          <Field label="Email" className="col-span-12 md:col-span-6">
            <input type="email" className={inputCls} value={formData.email || ''} onChange={(e) => setField('email', e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Reference 1 */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">บุคคลอ้างอิงคนที่ 1</h3>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ความสัมพันธ์" className="col-span-12 md:col-span-4" required>
            <select className={inputCls} value={formData.ref1Relation || ''} onChange={(e) => setField('ref1Relation', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="parent">บิดา/มารดา</option>
              <option value="sibling">พี่/น้อง</option>
              <option value="relative">ญาติ</option>
              <option value="friend">เพื่อน</option>
              <option value="colleague">เพื่อนร่วมงาน</option>
              <option value="other">อื่นๆ</option>
            </select>
          </Field>
          <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-4" required>
            <input className={inputCls} value={formData.ref1Name || ''} onChange={(e) => setField('ref1Name', e.target.value)} />
          </Field>
          <Field label="เบอร์โทรศัพท์" className="col-span-12 md:col-span-4" required>
            <input className={inputCls} value={formData.ref1Tel || ''} onChange={(e) => setField('ref1Tel', e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Reference 2 */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">บุคคลอ้างอิงคนที่ 2</h3>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ความสัมพันธ์" className="col-span-12 md:col-span-4">
            <select className={inputCls} value={formData.ref2Relation || ''} onChange={(e) => setField('ref2Relation', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="parent">บิดา/มารดา</option>
              <option value="sibling">พี่/น้อง</option>
              <option value="relative">ญาติ</option>
              <option value="friend">เพื่อน</option>
              <option value="colleague">เพื่อนร่วมงาน</option>
              <option value="other">อื่นๆ</option>
            </select>
          </Field>
          <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-4">
            <input className={inputCls} value={formData.ref2Name || ''} onChange={(e) => setField('ref2Name', e.target.value)} />
          </Field>
          <Field label="เบอร์โทรศัพท์" className="col-span-12 md:col-span-4">
            <input className={inputCls} value={formData.ref2Tel || ''} onChange={(e) => setField('ref2Tel', e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Village Headman */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ผู้ใหญ่บ้าน</h3>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ชื่อ-นามสกุล ผู้ใหญ่บ้าน (ถ้ามี)" className="col-span-12 md:col-span-6">
            <input className={inputCls} value={formData.headmanName || ''} onChange={(e) => setField('headmanName', e.target.value)} />
          </Field>
          <Field label="เบอร์โทรศัพท์ผู้ใหญ่บ้าน" className="col-span-12 md:col-span-6">
            <input className={inputCls} value={formData.headmanTel || ''} onChange={(e) => setField('headmanTel', e.target.value)} />
          </Field>
        </div>
      </div>

    </div>
  );
};
