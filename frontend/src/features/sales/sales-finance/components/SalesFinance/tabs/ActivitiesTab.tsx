import { FormField as Field, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';

export const ActivitiesTab = ({
  formData, setField, setModalOpen,
  salespersonLookupData, salesActivityLookupData, referrerLookupData, paymentMethodLookupData,
}: any) => {
  return (
    <div className="pb-6 mb-6 border-b border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Field label="รหัสพนักงานขาย">
          <LookupField
            label=""
            value={formData.salespersonId ?? ''}
            onChange={(val: string | number) => setField('salespersonId', String(val))}
            placeholder="พิมพ์ค้นหาพนักงานขาย..."
            options={(salespersonLookupData || []).map((s: any) => ({ value: s.salespersonId ?? '', label: s.salespersonId ?? '' }))}
            onClick={() => setModalOpen('salespersonModalOpen', true)}
          />
        </Field>
        <Field label="กิจกรรมการขาย">
          <LookupField
            label=""
            value={formData.salesActivity ?? ''}
            onChange={(val: string | number) => setField('salesActivity', String(val))}
            placeholder="พิมพ์ค้นหากิจกรรมการขาย..."
            options={(salesActivityLookupData || []).map((a: any) => ({ value: a.salesActivity ?? '', label: a.salesActivity ?? '' }))}
            onClick={() => setModalOpen('salesActivityModalOpen', true)}
          />
        </Field>
        <Field label="ผู้แนะนำการซื้อ">
          <LookupField
            label=""
            value={formData.referrer ?? ''}
            onChange={(val: string | number) => setField('referrer', String(val))}
            placeholder="พิมพ์ค้นหาผู้แนะนำการซื้อ..."
            options={(referrerLookupData || []).map((r: any) => ({ value: r.referrer ?? '', label: r.referrer ?? '' }))}
            onClick={() => setModalOpen('referrerModalOpen', true)}
          />
        </Field>
        <Field label="วิธีการชำระเงิน">
          <LookupField
            label=""
            value={formData.paymentMethod ?? ''}
            onChange={(val: string | number) => setField('paymentMethod', String(val))}
            placeholder="พิมพ์ค้นหาวิธีการชำระเงิน..."
            options={(paymentMethodLookupData || []).map((p: any) => ({ value: p.paymentMethod ?? '', label: p.paymentMethod ?? '' }))}
            onClick={() => setModalOpen('paymentMethodModalOpen', true)}
          />
        </Field>
        <Field label="หมายเหตุ" className="md:col-span-2 lg:col-span-4">
          <InputField hideLabel value={formData.remark ?? ''} onChange={(e) => setField('remark', e.target.value)} />
        </Field>
      </div>
    </div>
  );
};
