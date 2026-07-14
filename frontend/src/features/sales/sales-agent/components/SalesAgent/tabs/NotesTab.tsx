import { SectionTitle } from '@/components';

import { FormField as Field } from '@/components/forms';
import { inputCls } from '../../../../components/SalesUI';
import { NumField } from '../../../../components';
import { LookupField } from '../../../../../stock/components';

export const NotesTab = ({ formData, setField, setModalOpen, salesActivityLookupData, referrerLookupData }: any) => {
  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm space-y-6">
      <div>
        <SectionTitle as="h3" className="text-sm font-bold text-gray-900">บันทึกเพิ่มเติม</SectionTitle>
        <p className="text-xs text-gray-500 mt-1">ข้อมูลเพิ่มเติมเกี่ยวกับการขาย หรือหมายเหตุอื่นๆ</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
        <Field label="ยอดเงินตามใบลดหนี้">
          <NumField value={formData.creditNoteAmount ?? 0} onChange={(val) => setField('creditNoteAmount', val)} />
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
        <div className="sm:col-span-2 lg:col-span-3">
          <Field label="หมายเหตุอื่นๆ">
            <textarea className={`${inputCls} h-32 resize-none py-3`} placeholder="หมายเหตุอื่นๆ..." value={formData.otherNotes ?? ''} onChange={(e) => setField('otherNotes', e.target.value)} />
          </Field>
        </div>
      </div>
    </div>
  );
};
