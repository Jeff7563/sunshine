/**
 * บล็อกวันดิวงวด / ปล่อยรถ / lookup พนักงานและโซนเก็บเงิน
 * รวมค่าคอม, เบี้ยปรับล่าช้า, อัตราดอกเบี้ยเช่าซื้อและ EFF
 */
import DatePicker from '@/components/forms/DatePicker';
import { FormField as Field } from '@/components';
import { LookupInput } from '@/components/forms';
import { INST_INPUT as inputCls } from '../../installmentFormStyles';
import {
  CODE_NAME_COLUMNS,
  formatCodeName,
  parseNum,
  withCurrentOption,
  type CodeNameRow,
} from './helpers';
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

    <LookupInput<CodeNameRow>
      label="รหัสโซนเก็บเงิน"
      placeholder="เลือกโซนเก็บเงิน"
      value={formData.collection_zone_code ?? ''}
      displayValue={formatCodeName(formData.collection_zone_code ?? '', formData.collection_zone_name ?? '')}
      onSelect={(row) => set({ collection_zone_code: row.code, collection_zone_name: row.name })}
      lookupColumns={CODE_NAME_COLUMNS}
      lookupData={withCurrentOption(collectionZoneLookupData, formData.collection_zone_code, formData.collection_zone_name)}
      lookupTitle="เลือกโซนเก็บเงิน"
      selectOnRowClick
    />
    <LookupInput<CodeNameRow>
      label="รหัสพนักงานเก็บเงิน"
      placeholder="เลือกพนักงานเก็บเงิน"
      value={formData.collector_code ?? ''}
      displayValue={formatCodeName(formData.collector_code ?? '', formData.collector_name ?? '')}
      onSelect={(row) => set({ collector_code: row.code, collector_name: row.name })}
      lookupColumns={CODE_NAME_COLUMNS}
      lookupData={withCurrentOption(collectorLookupData, formData.collector_code, formData.collector_name)}
      lookupTitle="เลือกพนักงานเก็บเงิน"
      selectOnRowClick
    />
    <LookupInput<CodeNameRow>
      label="รหัสผู้ตรวจสอบ"
      placeholder="เลือกผู้ตรวจสอบ"
      value={formData.inspector_code ?? ''}
      displayValue={formatCodeName(formData.inspector_code ?? '', formData.inspector_name ?? '')}
      onSelect={(row) => set({ inspector_code: row.code, inspector_name: row.name })}
      lookupColumns={CODE_NAME_COLUMNS}
      lookupData={withCurrentOption(inspectorLookupData, formData.inspector_code, formData.inspector_name)}
      lookupTitle="เลือกผู้ตรวจสอบ"
      selectOnRowClick
    />
    <LookupInput<CodeNameRow>
      label="รหัสพนักงานขาย"
      placeholder="เลือกพนักงานขาย"
      value={formData.salesperson_code ?? ''}
      displayValue={formatCodeName(formData.salesperson_code ?? '', formData.salesperson_name ?? '')}
      onSelect={(row) => set({ salesperson_code: row.code, salesperson_name: row.name })}
      lookupColumns={CODE_NAME_COLUMNS}
      lookupData={withCurrentOption(salespersonLookupData, formData.salesperson_code, formData.salesperson_name)}
      lookupTitle="เลือกพนักงานขาย"
      selectOnRowClick
    />
    <LookupInput<CodeNameRow>
      label="กิจกรรมการขาย"
      placeholder="เลือกกิจกรรมการขาย"
      value={formData.sales_activity_code ?? ''}
      displayValue={formatCodeName(formData.sales_activity_code ?? '', formData.sales_activity_name ?? '')}
      onSelect={(row) => set({ sales_activity_code: row.code, sales_activity_name: row.name })}
      lookupColumns={CODE_NAME_COLUMNS}
      lookupData={withCurrentOption(salesActivityLookupData, formData.sales_activity_code, formData.sales_activity_name)}
      lookupTitle="เลือกกิจกรรมการขาย"
      selectOnRowClick
    />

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
