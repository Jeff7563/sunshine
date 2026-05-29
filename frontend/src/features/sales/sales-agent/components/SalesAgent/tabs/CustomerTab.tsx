import DatePicker from "@/components/forms/DatePicker";
import React from 'react';
import { FormField as Field, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { NumField } from '../../../../components';

export const CustomerTab = ({ formData, setField, setModalOpen, activeBranches }: any) => {
  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm space-y-8">
      {/* กลุ่ม 1: ข้อมูลเอกสาร */}
      <div>
        <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">ข้อมูลเอกสาร</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
          <Field label="ทำสัญญาขายที่สาขา">
            <LookupField label="" value={activeBranches.find((b: any) => b.id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขา" onClick={() => setModalOpen('branchModalOpen', true)} />
          </Field>
          <Field label="เลขที่สัญญา">
            <DatePicker value={formData.saleDocumentNo ?? ''} onChange={(val) => setField('saleDocumentNo', val)} />
          </Field>
          <Field label="วันทำสัญญา *">
            <DatePicker value={formData.contractDate ?? ''} onChange={(val) => setField('contractDate', val)} />
          </Field>
          <Field label="รหัสลูกค้า">
            <LookupField label="" value={formData.customerCode ?? ''} placeholder="เลือกลูกค้า" onClick={() => setModalOpen('customerModalOpen', true)} />
          </Field>
          <Field label="เลขที่ใบอนุมัติ">
            <DatePicker value={formData.approvalNo ?? ''} onChange={(val) => setField('approvalNo', val)} />
          </Field>
          {/* เว้นว่างเพื่อให้ตรงกับ Layout เดิม */}
          <div className="hidden lg:block lg:col-span-3" />
        </div>
      </div>

      {/* กลุ่ม 2: ข้อมูลลูกค้า */}
      <div>
        <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">ข้อมูลลูกค้า</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
          <Field label="รหัสลูกค้า">
            <LookupField label="" value={formData.customerId ?? ''} placeholder="เลือกลูกค้า" onClick={() => setModalOpen('customerModalOpen', true)} />
          </Field>
          <Field label="คำนำหน้า">
            <LookupField label="" value={formData.prefix ?? ''} placeholder="เลือกคำนำหน้า" onClick={() => setModalOpen('prefixModalOpen', true)} />
          </Field>
          <Field label="ชื่อจริง *">
            <InputField placeholder="ชื่อจริง" value={formData.firstName ?? ''} onChange={(val) => setField('firstName', val)} />
          </Field>
          <Field label="นามสกุล *">
            <InputField placeholder="นามสกุล" value={formData.lastName ?? ''} onChange={(val) => setField('lastName', val)} />
          </Field>
        </div>
      </div>

      {/* กลุ่ม 3: ข้อมูลการเงิน */}
      <div>
        <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">ข้อมูลการเงิน</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
          <Field label="รูปแบบการป้อนจำนวนเงิน">
            <div className="flex items-center gap-6 h-[42px]">
              {['include', 'exclude'].map((v) => (
                <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => setField('vatType', v)} className="accent-gray-800" />
                  {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
                </label>
              ))}
            </div>
          </Field>
          <Field label="อัตราภาษี (%)">
            <NumField value={formData.vatRate ?? 7} onChange={(val) => setField('vatRate', val)} />
          </Field>
          <Field label="การชำระเงิน">
            <LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setModalOpen('paymentMethodModalOpen', true)} />
          </Field>
          <Field label="เครดิต (วัน)">
            <NumField value={formData.creditTerm ?? 0} onChange={(val) => setField('creditTerm', val)} />
          </Field>
          <Field label="วันที่ครบกำหนดชำระ">
            <DatePicker value={formData.dueDate ?? ''} onChange={(val) => setField('dueDate', val)} />
          </Field>
          <Field label="รหัสพนักงานขาย">
            <LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModalOpen('salespersonModalOpen', true)} />
          </Field>
          <Field label="ค่านายหน้าขาย">
            <NumField value={formData.commission ?? 0} onChange={(val) => setField('commission', val)} />
          </Field>
          <Field label="เลขที่ปล่อยรถ">
            <DatePicker value={formData.releaseNo ?? ''} onChange={(val) => setField('releaseNo', val)} />
          </Field>
          <Field label="วันที่ปล่อยรถ">
            <DatePicker value={formData.releaseDate ?? ''} onChange={(val) => setField('releaseDate', val)} />
          </Field>
        </div>
      </div>
    </div>
  );
};
