import { FormField as Field, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';

export const ActivitiesTab = ({
  formData, setField, setModalOpen
}: any) => {
  return (
    <div className="pb-6 mb-6 border-b border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Field label="รหัสพนักงานขาย">
          <LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModalOpen('salespersonModalOpen', true)} />
        </Field>
        <Field label="กิจกรรมการขาย">
          <LookupField label="" value={formData.salesActivity ?? ''} placeholder="เลือกกิจกรรมการขาย" onClick={() => setModalOpen('salesActivityModalOpen', true)} />
        </Field>
        <Field label="ผู้แนะนำการซื้อ">
          <LookupField label="" value={formData.referrer ?? ''} placeholder="เลือกผู้แนะนำการซื้อ" onClick={() => setModalOpen('referrerModalOpen', true)} />
        </Field>
        <Field label="วิธีการชำระเงิน">
          <LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setModalOpen('paymentMethodModalOpen', true)} />
        </Field>
        <Field label="หมายเหตุ" className="md:col-span-2 lg:col-span-4">
          <InputField hideLabel value={formData.remark ?? ''} onChange={(e) => setField('remark', e.target.value)} />
        </Field>
      </div>
    </div>
  );
};
