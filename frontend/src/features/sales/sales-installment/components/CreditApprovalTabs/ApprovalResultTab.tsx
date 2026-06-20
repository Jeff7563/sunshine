import { SectionTitle } from '@/components';
import React from 'react';
import { FormField as Field, InputField } from '@/components/forms';
import DatePicker from "@/components/forms/DatePicker";
import { STATUS_OPTIONS, STATUS_CONFIG } from './constants';

export const ApprovalResultTab = ({ formState }: any) => {
  const { formData, setField } = formState;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-6 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-lg font-bold text-indigo-900 border-b border-indigo-100/50 pb-3 flex items-center gap-2">บันทึกผลการพิจารณาสินเชื่อ</SectionTitle>
        
        <div className="grid grid-cols-12 gap-4">
          <Field label="ผลพิจารณา" className="col-span-12 md:col-span-4" required>
            <select 
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
              value={formData.approvalStatus || ''}
              onChange={(e) => setField('approvalStatus', e.target.value)}
            >
              <option value="">เลือกผลการพิจารณา...</option>
              <option value="O">O = เปิดใบคำขอ</option>
              <option value="W">W = รอพิจารณา</option>
              <option value="L">L = กำลังพิจารณาสินเชื่อ</option>
              <option value="Y">Y = อนุมัติสินเชื่อ (ผ่านร้าน)</option>
              <option value="F">F = อนุมัติสินเชื่อ (ส่งไฟแนนซ์)</option>
              <option value="R">R = รอแก้ไขเปลี่ยนเงื่อนไข</option>
              <option value="N">N = ไม่อนุมัติ</option>
              <option value="C">C = ยกเลิกใบคำขอ</option>
              <option value="A">A = ทำสัญญาแล้ว</option>
            </select>
          </Field>
          
          <Field label="เลขที่อนุมัติ" className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.approvalNo || ''} onChange={(e) => setField('approvalNo', e.target.value)} />
          </Field>
          
          <Field label="วันที่อนุมัติ" className="col-span-12 md:col-span-4">
            <DatePicker value={formData.approvalDate || ''} onChange={(val) => setField('approvalDate', val)} />
          </Field>
        </div>
      </div>

      <div className="space-y-6 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-lg font-bold text-emerald-900 border-b border-emerald-100/50 pb-3 flex items-center gap-2">แยกคะแนนแต่ละประเภท</SectionTitle>
        
        <div className="grid grid-cols-12 gap-4">
          <Field label="คะแนนเฉลี่ยของลูกค้า" className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.averageScore || ''} onChange={(e) => setField('averageScore', e.target.value)} />
          </Field>
          
          <Field label="ส่งประกัน (ฉ้อฉลหรือไม่ฉ้อฉล)" className="col-span-12 md:col-span-4">
            <select 
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
              value={formData.insuranceFraud || ''}
              onChange={(e) => setField('insuranceFraud', e.target.value)}
            >
              <option value="">เลือก...</option>
              <option value="ฉ้อฉล">ฉ้อฉล</option>
              <option value="ไม่ฉ้อฉล">ไม่ฉ้อฉล</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="หมายเหตุ" className="col-span-12">
            <textarea 
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white min-h-[80px]"
              value={formData.approvalRemarks || ''}
              onChange={(e) => setField('approvalRemarks', e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="ผู้ตรวจสินเชื่อ" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.creditChecker || ''} onChange={(e) => setField('creditChecker', e.target.value)} />
          </Field>
          
          <Field label="ผู้อนุมัติ" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.approver || ''} onChange={(e) => setField('approver', e.target.value)} />
          </Field>
        </div>
      </div>
    </div>
  );
};
