import React from 'react';
import { FormField as Field, SelectField, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { Button } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { inputCls } from '../../../../components/SalesUI';
import { FormSection } from '@/components';

export const PricingTab = ({
  formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory, branches
}: any) => {
  return (
    <>
      <FormSection title="ราคาสินค้า" cols={4}>
        <Field label="ราคาขายมาตรฐาน">
          <input type="number" min={0} className={inputCls} value={formData.standardPrice ?? 0} onChange={(e) => setField('standardPrice', Number(e.target.value) || 0)} />
        </Field>
        <Field label="ส่วนลดเงินสด">
          <input type="number" min={0} className={inputCls} value={formData.cashDiscount ?? 0} onChange={(e) => setField('cashDiscount', Number(e.target.value) || 0)} />
        </Field>
        <Field label="ราคาอุปกรณ์">
          <input type="number" min={0} className={inputCls} value={formData.accessoryPrice ?? 0} onChange={(e) => setField('accessoryPrice', Number(e.target.value) || 0)} />
        </Field>
        <Field label="รหัสบริษัทไฟแนนซ์">
          <LookupField label="" value={(formData as any).financeCompanyCode ?? ''} placeholder="เลือกบริษัทไฟแนนซ์" onClick={() => { }} />
        </Field>
        <Field label="ค่าคอมไฟแนนซ์">
          <input type="number" min={0} className={inputCls} value={formData.financeCommission ?? 0} onChange={(e) => setField('financeCommission', Number(e.target.value) || 0)} />
        </Field>
        <Field label="รหัสพนักงานขาย">
          <LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModalOpen('salespersonModalOpen', true)} />
        </Field>
        <Field label="ค่าคอมพนักงานขาย">
          <input type="number" min={0} className={inputCls} value={formData.salesCommission ?? 0} onChange={(e) => setField('salesCommission', Number(e.target.value) || 0)} />
        </Field>
        <Field label="ราคาขายจริงรวมอุปกรณ์">
          <input type="number" min={0} className={inputCls} value={formData.netVehiclePrice ?? 0} onChange={(e) => setField('netVehiclePrice', Number(e.target.value) || 0)} />
        </Field>
        <Field label="เงินดาวน์">
          <input type="number" min={0} className={inputCls} value={formData.downPayment ?? 0} onChange={(e) => setField('downPayment', Number(e.target.value) || 0)} />
        </Field>
        <Field label="เลขที่กรมธรรม์ พ.ร.บ.">
          <InputField hideLabel value={formData.pratimaPolicyNo ?? ''} onChange={(e) => setField('pratimaPolicyNo', e.target.value)} />
        </Field>
        <Field label="เลขที่กรมธรรม์ ประกัน">
          <InputField hideLabel value={formData.insurancePolicyNo ?? ''} onChange={(e) => setField('insurancePolicyNo', e.target.value)} />
        </Field>
        <Field label="เลขที่ใบกำกับ">
          <InputField hideLabel value={formData.invoiceNumber ?? ''} onChange={(e) => setField('invoiceNumber', e.target.value)} />
        </Field>
      </FormSection>
    </>
  );
};
