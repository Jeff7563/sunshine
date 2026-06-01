import DatePicker from "@/components/forms/DatePicker";
import React from 'react';
import { FormField as Field, SelectField, InputField, LookupField } from '@/components/forms';
import { Button } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { TbFileText } from 'react-icons/tb';
import { inputCls } from '../../../../components/SalesUI';
import { FormSection } from '@/components';

export const CustomerTab = ({
  formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory, branches
}: any) => {
  return (
    <>
      {/* กลุ่ม 1: ข้อมูลเอกสาร */}
      <FormSection title="ข้อมูลเอกสาร" cols={1} showDivider={false}>
        <Field label="ทำสัญญาขายที่สาขา">
          <LookupField label="" value={branches?.find((b: any) => b.branch_id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขา" onClick={() => setModalOpen('branchModalOpen', true)} />
        </Field>
        <Field label="วันทำสัญญา *">
          <DatePicker value={formData.contractDate ?? ''} onChange={(val) => setField('contractDate', val)} />
        </Field>
        <Field label="เลขที่ใบจอง">
          <LookupField label="" value={formData.bookingNo ?? ''} placeholder="เลือกใบจอง" onClick={() => setModalOpen('bookingModalOpen', true)} />
        </Field>
        <Field label="เลขที่สัญญา">
          <InputField hideLabel value={formData.saleDocumentNo ?? ''} onChange={(e) => setField('saleDocumentNo', e.target.value)} />
        </Field>
        <Field label="เลขที่ใบอนุมัติ">
          <InputField hideLabel value={formData.creditApprovalNo ?? ''} onChange={(e) => setField('creditApprovalNo', e.target.value)} />
        </Field>
        <Field label="เลขที่ใบเสนอราคา">
          <LookupField label="" value={formData.quotationNo ?? ''} placeholder="เลือกใบเสนอราคา" onClick={() => setModalOpen('quotationModalOpen', true)} />
        </Field>
      </FormSection>

      {/* กลุ่ม 2: ข้อมูลลูกค้า */}
      <FormSection title="ข้อมูลลูกค้า" cols={1} showDivider={false}>
        <Field label="รหัสลูกค้า">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <LookupField label="" value={formData.customerId ?? ''} placeholder="เลือกลูกค้า" onClick={() => setModalOpen('customerModalOpen', true)} />
            </div>
            <div>
              <Button size="sm" variant="primary" title="รายละเอียดลูกค้า" onClick={() => setModalOpen('customerDetailModalOpen', true)} icon={TbFileText} className="w-9 h-8 p-0 justify-center" />
            </div>
          </div>
        </Field>
        <Field label="คำนำหน้า">
          <LookupField label="" value={formData.prefix ?? ''} placeholder="เลือกคำนำหน้า" onClick={() => setModalOpen('prefixModalOpen', true)} />
        </Field>
        <Field label="ชื่อจริง *">
          <InputField hideLabel type="text" placeholder="ชื่อจริง" value={formData.firstName ?? ''} onChange={(e) => setField('firstName', e.target.value)} />
        </Field>
        <Field label="นามสกุล *">
          <InputField hideLabel type="text" placeholder="นามสกุล" value={formData.lastName ?? ''} onChange={(e) => setField('lastName', e.target.value)} />
        </Field>
      </FormSection>

      {/* กลุ่ม 3: ข้อมูลสินค้า */}
      <FormSection title="ข้อมูลสินค้า" cols={1} showDivider={false}>
        <Field label="เลขตัวถัง">
          <LookupField
            label=""
            value={formData.chassisNo ?? ''}
            placeholder="เลือกเลขตัวถัง"
            onClick={() => setModalOpen('chassisModalOpen', true)}
          />
        </Field>
        <Field label="ทะเบียน">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <InputField hideLabel type="text" value={formData.licensePlate ?? ''} onChange={(e) => setField('licensePlate', e.target.value)} placeholder="ทะเบียนรถ" />
            </div>
            <div>
              <Button size="sm" variant="primary" title="รายละเอียดทะเบียน" onClick={() => setModalOpen('licenseDetailModalOpen', true)} icon={TbFileText} className="w-9 h-8 p-0 justify-center" />
            </div>
          </div>
        </Field>
        <Field label="รหัสสินค้า">
          <InputField hideLabel value={formData.productCode ?? ''} onChange={(e) => setField('productCode', e.target.value)} />
        </Field>
        <Field label="รหัสคลังสินค้า">
          <LookupField label="" value={(formData as any).warehouse_code ?? ''} placeholder="เลือกคลังสินค้า" onClick={() => { }} />
        </Field>
      </FormSection>

      {/* กลุ่ม 4: ตัวเลือกการขาย */}
      <FormSection title="ตัวเลือกการขาย" cols={1} showDivider={false}>
        <Field label="อัตรา VAT (%)">
          <InputField hideLabel type="text" value={formData.vatRate ?? 7} onChange={(e) => setField('vatRate', Number(String(e.target.value).replace(/[^0-9.]/g, '')))} />
        </Field>
        <Field label="รูปแบบการป้อนจำนวนเงิน">
          <div className="flex items-center gap-6 h-[42px]">
            {['include', 'exclude'].map((v) => (
              <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => setField('vatType', v as 'include' | 'exclude')} className="accent-gray-800" />
                {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
              </label>
            ))}
          </div>
        </Field>
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <Field label="วิธีการชำระเงิน">
              <LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setModalOpen('paymentMethodModalOpen', true)} />
            </Field>
          </div>
          <div className="w-20">
            <Field label="ที่อยู่พิมพ์">
              <InputField hideLabel type="text" className={`${inputCls} text-center`} value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => setField('printAddress', e.target.value)} />
            </Field>
          </div>
        </div>
      </FormSection>
    </>
  );
};
