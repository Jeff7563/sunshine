import React from 'react';
import { FormField as Field, SelectField, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { Button } from '@/components'
import { NumField } from '../../../../components';
import { FaList, FaPlus, FaTrash } from 'react-icons/fa6';
import { inputCls } from '../../../../components/SalesUI';
import { FormSection } from '@/components';

export const PricingTab = ({
  formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory, branches
}: any) => {
  return (
    <div className="space-y-4">
      <FormSection title="รายละเอียดการขาย" cols={4} showDivider={false}>
        <Field label="ราคาขายมาตรฐาน">
          <NumField min={0} value={formData.standardPrice ?? 0} onChange={(val) => setField('standardPrice', val || 0)} />
        </Field>
        <Field label="ส่วนลดเงินสด">
          <NumField min={0} value={formData.cashDiscount ?? 0} onChange={(val) => setField('cashDiscount', val || 0)} />
        </Field>
        <Field label="ราคาอุปกรณ์">
          <NumField min={0} value={formData.accessoryPrice ?? 0} onChange={(val) => setField('accessoryPrice', val || 0)} />
        </Field>
        <Field label="เลขที่ใบกำกับ">
          <InputField hideLabel value={formData.invoiceNumber ?? ''} onChange={(e) => setField('invoiceNumber', e.target.value)} />
        </Field>

        <Field label="รหัสบริษัทไฟแนนซ์">
          <LookupField label="" value={(formData as any).financeCompanyCode ?? ''} placeholder="เลือกบริษัทไฟแนนซ์" onClick={() => { }} />
        </Field>
        <Field label="ค่าคอมไฟแนนซ์">
          <NumField min={0} value={formData.financeCommission ?? 0} onChange={(val) => setField('financeCommission', val || 0)} />
        </Field>
        <Field label="รหัสพนักงานขาย">
          <LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModalOpen('salespersonModalOpen', true)} />
        </Field>
        <Field label="ค่าคอมพนักงานขาย">
          <NumField min={0} value={formData.salesCommission ?? 0} onChange={(val) => setField('salesCommission', val || 0)} />
        </Field>
      </FormSection>

      <FormSection title="ราคาขาย+อุปกรณ์" cols={4} showDivider={false}>
        <Field label="ราคาขายจริงรวมอุปกรณ์">
          <NumField min={0} value={formData.netVehiclePrice ?? 0} onChange={(val) => setField('netVehiclePrice', val || 0)} />
        </Field>
        <Field label="เงินดาวน์">
          <NumField min={0} value={formData.downPayment ?? 0} onChange={(val) => setField('downPayment', val || 0)} />
        </Field>
        <div className="flex items-end pb-1">
          <Button 
            variant="outline" 
            className="w-full gap-2 text-primary-600 border-primary-200 hover:bg-primary-50 bg-white"
            onClick={() => setModalOpen('pricingDetailModalOpen', true)}
          >
            <FaList /> Detail
          </Button>
        </div>
      </FormSection>

      <FormSection title="พ.ร.บ และ ประกัน" cols={4} showDivider={false}>
        <Field label="เลขที่กรมธรรม์ พ.ร.บ.">
          <InputField hideLabel value={formData.pratimaPolicyNo ?? ''} onChange={(e) => setField('pratimaPolicyNo', e.target.value)} />
        </Field>
        <Field label="เลขที่กรมธรรม์ ประกัน">
          <InputField hideLabel value={formData.insurancePolicyNo ?? ''} onChange={(e) => setField('insurancePolicyNo', e.target.value)} />
        </Field>
      </FormSection>
    </div>
  );
};
