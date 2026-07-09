import { FormField as Field, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';

export const ActivitiesTab = ({
  formData, setField, setModalOpen
}: any) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Col 1: พนักงานขาย */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">พนักงานขาย</h4>

        <Field label="รหัสพนักงานขาย">
          <LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModalOpen('salespersonModalOpen', true)} />
        </Field>
        <Field label="กิจกรรมการขาย">
          <LookupField label="" value={formData.salesActivity ?? ''} placeholder="เลือกกิจกรรมการขาย" onClick={() => setModalOpen('salesActivityModalOpen', true)} />
        </Field>
      </div>

      {/* Col 2: ช่องทางการขาย */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ช่องทางการขาย</h4>

        <Field label="ผู้แนะนำการซื้อ">
          <LookupField label="" value={formData.referrer ?? ''} placeholder="เลือกผู้แนะนำการซื้อ" onClick={() => setModalOpen('referrerModalOpen', true)} />
        </Field>
        <Field label="วิธีการชำระเงิน">
          <LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setModalOpen('paymentMethodModalOpen', true)} />
        </Field>
      </div>

      {/* Col 3: หมายเหตุ */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">หมายเหตุ</h4>

        <Field label="หมายเหตุ">
          <InputField hideLabel value={formData.remark ?? ''} onChange={(e) => setField('remark', e.target.value)} />
        </Field>
      </div>
    </div>
  );
};
