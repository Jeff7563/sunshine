/**
 * บล็อกวันดิวงวด / ปล่อยรถ / lookup พนักงานและโซนเก็บเงิน
 * รวมค่าคอม, เบี้ยปรับล่าช้า, อัตราดอกเบี้ยเช่าซื้อและ EFF
 */
import DatePicker from '@/components/forms/DatePicker';
import { FormField as Field } from '@/components';
import LookupField from '@/components/forms/LookupField';
import { INST_INPUT as inputCls } from '../../installmentFormStyles';
import { parseNum } from './helpers';
import { UnitField } from './UnitField';
import type {
  CodeNameRow as FormCodeNameRow,
  ContractFormSet,
  SalesInstallmentContractFormData,
} from '../../contractFormTypes';

type StaffRatesSectionProps = {
  formData: SalesInstallmentContractFormData;
  set: ContractFormSet;
  collectionZoneLookupData?: FormCodeNameRow[];
  collectorLookupData?: FormCodeNameRow[];
  inspectorLookupData?: FormCodeNameRow[];
  salespersonLookupData?: FormCodeNameRow[];
  salesActivityLookupData?: FormCodeNameRow[];
};

export const StaffRatesSection = ({
  formData,
  set,
  collectionZoneLookupData,
  collectorLookupData,
  inspectorLookupData,
  salespersonLookupData,
  salesActivityLookupData,
}: StaffRatesSectionProps) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    <Field label="วันดิวงวดแรก">
      <DatePicker value={formData.first_payment_date} onChange={(val) => set({ first_payment_date: val })} />
    </Field>
    <Field label="วันดิวงวดสุดท้าย">
      <DatePicker value={formData.last_payment_date} onChange={(val) => set({ last_payment_date: val })} />
    </Field>
    <Field label="เลขที่ใบปล่อยรถ">
      <input
        type="text"
        value={formData.delivery_order_no}
        onChange={(e) => set({ delivery_order_no: e.target.value })}
        className={inputCls}
      />
    </Field>
    <Field label="วันที่ปล่อยรถ">
      <DatePicker value={formData.delivery_order_date} onChange={(val) => set({ delivery_order_date: val })} />
    </Field>

    <Field label="รหัสโซนเก็บเงิน">
      <LookupField
        value={formData.collection_zone_code ?? ''}
        onChange={(val: string | number) => {
          const found = (collectionZoneLookupData || []).find((o) => o.code === val);
          set({ collection_zone_code: String(val), collection_zone_name: found?.name ?? formData.collection_zone_name });
        }}
        placeholder="พิมพ์ค้นหาโซนเก็บเงิน..."
        options={(collectionZoneLookupData || []).map((o) => ({ value: o.code, label: o.name }))}
        onClick={() => {}}
      />
    </Field>
    <Field label="รหัสพนักงานเก็บเงิน">
      <LookupField
        value={formData.collector_code ?? ''}
        onChange={(val: string | number) => {
          const found = (collectorLookupData || []).find((o) => o.code === val);
          set({ collector_code: String(val), collector_name: found?.name ?? formData.collector_name });
        }}
        placeholder="พิมพ์ค้นหาพนักงานเก็บเงิน..."
        options={(collectorLookupData || []).map((o) => ({ value: o.code, label: o.name }))}
        onClick={() => {}}
      />
    </Field>
    <Field label="รหัสผู้ตรวจสอบ">
      <LookupField
        value={formData.inspector_code ?? ''}
        onChange={(val: string | number) => {
          const found = (inspectorLookupData || []).find((o) => o.code === val);
          set({ inspector_code: String(val), inspector_name: found?.name ?? formData.inspector_name });
        }}
        placeholder="พิมพ์ค้นหาผู้ตรวจสอบ..."
        options={(inspectorLookupData || []).map((o) => ({ value: o.code, label: o.name }))}
        onClick={() => {}}
      />
    </Field>
    <Field label="รหัสพนักงานขาย">
      <LookupField
        value={formData.salesperson_code ?? ''}
        onChange={(val: string | number) => {
          const found = (salespersonLookupData || []).find((o) => o.code === val);
          set({ salesperson_code: String(val), salesperson_name: found?.name ?? formData.salesperson_name });
        }}
        placeholder="พิมพ์ค้นหาพนักงานขาย..."
        options={(salespersonLookupData || []).map((o) => ({ value: o.code, label: o.name }))}
        onClick={() => {}}
      />
    </Field>
    <Field label="กิจกรรมการขาย">
      <LookupField
        value={formData.sales_activity_code ?? ''}
        onChange={(val: string | number) => {
          const found = (salesActivityLookupData || []).find((o) => o.code === val);
          set({ sales_activity_code: String(val), sales_activity_name: found?.name ?? formData.sales_activity_name });
        }}
        placeholder="พิมพ์ค้นหากิจกรรมการขาย..."
        options={(salesActivityLookupData || []).map((o) => ({ value: o.code, label: o.name }))}
        onClick={() => {}}
      />
    </Field>

    <UnitField
      label="ค่าคอมพนักงานขาย"
      value={formData.sales_commission}
      onChange={(v) => set({ sales_commission: v })}
    />
    <UnitField
      label="อัตราเบี้ยปรับล่าช้า"
      value={formData.late_payment_penalty_rate}
      onChange={(v) => set({ late_payment_penalty_rate: v })}
      unit="%ต่อเดือน"
    />
    <UnitField
      label="ชำระล่าช้าได้ไม่เกิน"
      value={formData.late_payment_grace_period}
      onChange={(v) => set({ late_payment_grace_period: v })}
      unit="วัน"
    />
    <UnitField
      label="อัตราดอกเบี้ยเช่าซื้อ"
      value={formData.interest_rate}
      onChange={(v) => set({ interest_rate: v })}
      unit="%ต่อปี"
    />
    <Field label="อัตราดอกเบี้ยเช่าซื้อจริง">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={formData.interest_rate}
          onChange={(e) => set({ interest_rate: parseNum(e.target.value) })}
          className={`${inputCls} flex-1`}
          aria-label="อัตราดอกเบี้ยเช่าซื้อจริง %ต่อปี"
        />
        <span className="text-sm text-gray-500 shrink-0">%ต่อปี</span>
        <input
          type="text"
          value={formData.hire_purchase_interest_rate_monthly}
          onChange={(e) => set({ hire_purchase_interest_rate_monthly: parseNum(e.target.value) })}
          className={`${inputCls} flex-1`}
          aria-label="อัตราดอกเบี้ยเช่าซื้อจริง %ต่อเดือน"
        />
        <span className="text-sm text-gray-500 shrink-0">%ต่อเดือน</span>
      </div>
    </Field>
    <Field label="อัตราดอกเบี้ย EFF จริง" className="md:col-span-2">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={formData.effective_interest_rate}
          onChange={(e) => set({ effective_interest_rate: parseNum(e.target.value) })}
          className={`${inputCls} flex-1`}
          aria-label="อัตราดอกเบี้ย EFF จริง %ต่อปี"
        />
        <span className="text-sm text-gray-500 shrink-0">%ต่อปี</span>
        <input
          type="text"
          value={formData.effective_interest_rate_monthly}
          onChange={(e) => set({ effective_interest_rate_monthly: parseNum(e.target.value) })}
          className={`${inputCls} flex-1`}
          aria-label="อัตราดอกเบี้ย EFF จริง %ต่อเดือน"
        />
        <span className="text-sm text-gray-500 shrink-0">%ต่อเดือน</span>
      </div>
    </Field>
  </div>
);
