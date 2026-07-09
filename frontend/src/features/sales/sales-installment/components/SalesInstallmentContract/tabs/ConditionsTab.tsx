import DatePicker from '@/components/forms/DatePicker';
import { FormField as Field } from '@/components';
import Button from '@/components/forms/Button';
import {
  INST_INPUT as inputCls,
  INST_INPUT_RO as readOnlyCls,
  INST_LOOKUP_BTN,
} from '../installmentFormStyles';
import { TbCalculator, TbListDetails, TbSearch } from 'react-icons/tb';

const fmt = (n: number) =>
  Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const parseNum = (raw: string) => Number(String(raw).replace(/[^0-9.]/g, '')) || 0;

const numDisplay = (value: number | string) => {
  const n = typeof value === 'number' ? value : parseNum(String(value));
  return n === 0 ? '' : value;
};

const SummaryValue = ({
  label,
  value,
  tone = 'green',
  onChange,
}: {
  label: string;
  value: number | string;
  tone?: 'green' | 'teal';
  onChange?: (v: number) => void;
}) => {
  const labelCls =
    tone === 'green'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : 'bg-cyan-100 text-cyan-800 border-cyan-200';
  const display = typeof value === 'number' ? value : parseNum(String(value));

  return (
    <div className="flex items-stretch gap-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className={`shrink-0 px-3 py-2 text-xs font-bold border-r whitespace-nowrap flex items-center ${labelCls}`}>
        {label}
      </div>
      <input
        type="text"
        value={onChange ? numDisplay(display) : display === 0 ? '' : fmt(display)}
        readOnly={!onChange}
        onChange={(e) => onChange?.(parseNum(e.target.value))}
        placeholder={onChange ? '0.00' : undefined}
        className={`flex-1 min-w-0 px-3 py-2 text-sm font-semibold text-gray-900 text-right tabular-nums outline-none ${
          onChange ? 'bg-white focus:bg-primary-50/30' : 'bg-white cursor-default'
        }`}
        aria-label={label}
      />
    </div>
  );
};

const LookupRow = ({
  label,
  code,
  name,
  onLookup,
  onCodeChange,
  placeholder = 'รหัส',
}: {
  label: string;
  code: string;
  name: string;
  onLookup: () => void;
  onCodeChange?: (v: string) => void;
  placeholder?: string;
}) => (
  <Field label={label}>
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={code}
        onChange={(e) => onCodeChange?.(e.target.value)}
        placeholder={placeholder}
        className={`${inputCls} !w-24 shrink-0`}
      />
      <button type="button" onClick={onLookup} className={INST_LOOKUP_BTN} aria-label={`ค้นหา${label}`}>
        <TbSearch className="w-4 h-4" />
      </button>
      <input type="text" value={name} readOnly className={`${readOnlyCls} flex-1 min-w-0`} />
    </div>
  </Field>
);

const UnitField = ({
  label,
  value,
  onChange,
  unit,
  readOnly = false,
  suffix,
}: {
  label: string;
  value: number | string;
  onChange?: (v: number) => void;
  unit?: string;
  readOnly?: boolean;
  suffix?: React.ReactNode;
}) => (
  <Field label={label}>
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={numDisplay(value)}
        readOnly={readOnly}
        onChange={(e) => onChange?.(parseNum(e.target.value))}
        placeholder={onChange && !readOnly ? '0.00' : undefined}
        className={readOnly ? `${readOnlyCls} flex-1` : `${inputCls} flex-1`}
      />
      {suffix}
      {unit && <span className="text-sm text-gray-500 whitespace-nowrap shrink-0">{unit}</span>}
    </div>
  </Field>
);

export const ConditionsTab = ({ formData, set, grandTotal, accessoryTotal, setModal }: any) => {
  const installmentTotal =
    formData.installment_price_with_accessories > 0
      ? formData.installment_price_with_accessories
      : grandTotal;

  const netCash =
    formData.net_cash_price > 0
      ? formData.net_cash_price
      : formData.vehicle_price - (formData.vehicle_discount || 0);

  const storefrontPrice =
    formData.storefront_price_with_vat > 0 ? formData.storefront_price_with_vat : formData.vehicle_price;

  const applyInstallmentTotal = () => {
    set({
      installment_price_with_accessories: grandTotal,
      net_cash_price: netCash,
      storefront_price_with_vat: storefrontPrice,
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ราคาขาย/เงินดาวน์</h4>
          <UnitField
            label="ราคาขายมาตรฐาน"
            value={formData.vehicle_price}
            onChange={(v) => set({ vehicle_price: v })}
          />
          <UnitField
            label="ราคาขายผ่อน+อุปกรณ์"
            value={installmentTotal}
            onChange={(v) => set({ installment_price_with_accessories: v })}
            unit="บาท"
            suffix={
              <button
                type="button"
                onClick={applyInstallmentTotal}
                className={INST_LOOKUP_BTN}
                title="คำนวณจากราคารถ+อุปกรณ์"
              >
                <TbCalculator className="w-4 h-4" />
              </button>
            }
          />
          <UnitField
            label="เงินดาวน์"
            value={formData.down_payment}
            onChange={(v) => set({ down_payment: v })}
            unit="บาท"
          />
        </div>

        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">เงื่อนไขงวด</h4>
          <UnitField
            label="จำนวนงวดที่ผ่อน"
            value={formData.lease_term_months}
            onChange={(v) => set({ lease_term_months: v })}
            unit="งวด"
          />
          <UnitField
            label="ผ่อนชำระ"
            value={formData.installment_interval_months ?? 1}
            onChange={(v) => set({ installment_interval_months: v })}
            unit="เดือนต่องวด"
          />
          <Field label="ใบกำกับเงินดาวน์">
            <input
              type="text"
              value={formData.down_payment_receipt}
              onChange={(e) => set({ down_payment_receipt: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="วันที่ใบกำกับ">
            <DatePicker compact value={formData.down_payment_receipt_date} onChange={(val) => set({ down_payment_receipt_date: val })} />
          </Field>
        </div>

        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">สรุปค่างวด</h4>
          <SummaryValue
            label="ค่างวดงวดแรก"
            value={formData.first_monthly_payment}
            tone="green"
            onChange={(v) => set({ first_monthly_payment: v })}
          />
          <SummaryValue
            label="งวดต่อไป"
            value={formData.next_monthly_payment}
            tone="green"
            onChange={(v) => set({ next_monthly_payment: v })}
          />
          <SummaryValue
            label="ราคาขายสดสุทธิ"
            value={netCash}
            tone="green"
            onChange={(v) => set({ net_cash_price: v })}
          />
          <SummaryValue
            label="ค่างวดสุดท้าย+ภาษี"
            value={formData.last_monthly_payment}
            tone="teal"
            onChange={(v) => set({ last_monthly_payment: v })}
          />
          <Button
            variant="outline"
            size="sm"
            icon={TbListDetails}
            className="w-full"
            onClick={() => {
              set({
                first_monthly_payment: formData.monthly_installment || formData.next_monthly_payment,
                next_monthly_payment: formData.monthly_installment || formData.next_monthly_payment,
                net_cash_price: netCash,
                storefront_price_with_vat: storefrontPrice,
                interest_amount:
                  Math.max(0, installmentTotal - netCash - (formData.down_payment || 0)),
              });
            }}
          >
            รายละเอียด
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 sm:p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SummaryValue
            label="ราคาขายหน้าร้าน+Vat"
            value={storefrontPrice}
            tone="teal"
            onChange={(v) => set({ storefront_price_with_vat: v })}
          />
          <SummaryValue
            label="ดอกผลเช่าซื้อ"
            value={formData.interest_amount}
            tone="teal"
            onChange={(v) => set({ interest_amount: v })}
          />
        </div>
        <p className="mt-3 text-xs text-gray-400">
          อุปกรณ์รวม {fmt(accessoryTotal ?? 0)} บาท · ยอดผ่อน+อุปกรณ์ {fmt(installmentTotal)} บาท
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">เงื่อนไขและอัตราดอกเบี้ย (1)</h4>
          <div className="space-y-4">
            <Field label="วันดิวงวดแรก">
              <DatePicker compact value={formData.first_payment_date} onChange={(val) => set({ first_payment_date: val })} />
            </Field>
            <Field label="เลขที่ใบปล่อยรถ">
              <input
                type="text"
                value={formData.delivery_order_no}
                onChange={(e) => set({ delivery_order_no: e.target.value })}
                className={inputCls}
              />
            </Field>
            <LookupRow
              label="รหัสโซนเก็บเงิน"
              code={formData.collection_zone_code}
              name={formData.collection_zone_name}
              onLookup={() => setModal('collectionZone', true)}
              onCodeChange={(v) => set({ collection_zone_code: v })}
            />
            <LookupRow
              label="รหัสพนักงานเก็บเงิน"
              code={formData.collector_code}
              name={formData.collector_name}
              onLookup={() => setModal('collector', true)}
              onCodeChange={(v) => set({ collector_code: v })}
            />
            <UnitField
              label="อัตราเบี้ยปรับล่าช้า"
              value={formData.late_payment_penalty_rate}
              onChange={(v) => set({ late_payment_penalty_rate: v })}
              unit="%ต่อเดือน"
            />
            <UnitField
              label="อัตราดอกเบี้ยเช่าซื้อ"
              value={formData.interest_rate}
              onChange={(v) => set({ interest_rate: v })}
              unit="%ต่อปี"
            />
          </div>
        </div>

        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">เงื่อนไขและอัตราดอกเบี้ย (2)</h4>
          <div className="space-y-4">
            <Field label="วันดิวงวดสุดท้าย">
              <DatePicker compact value={formData.last_payment_date} onChange={(val) => set({ last_payment_date: val })} />
            </Field>
            <Field label="วันที่ปล่อยรถ">
              <DatePicker compact value={formData.delivery_order_date} onChange={(val) => set({ delivery_order_date: val })} />
            </Field>
            <LookupRow
              label="รหัสผู้ตรวจสอบ"
              code={formData.inspector_code}
              name={formData.inspector_name}
              onLookup={() => setModal('inspector', true)}
              onCodeChange={(v) => set({ inspector_code: v })}
            />
            <UnitField
              label="ชำระล่าช้าได้ไม่เกิน"
              value={formData.late_payment_grace_period}
              onChange={(v) => set({ late_payment_grace_period: v })}
              unit="วัน"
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
            <Field label="อัตราดอกเบี้ย EFF จริง">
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
        </div>

        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">พนักงานขายและค่าคอม</h4>
          <div className="space-y-4">
            <LookupRow
              label="รหัสพนักงานขาย"
              code={formData.salesperson_code}
              name={formData.salesperson_name}
              onLookup={() => setModal('salesperson', true)}
              onCodeChange={(v) => set({ salesperson_code: v })}
            />
            <LookupRow
              label="กิจกรรมการขาย"
              code={formData.sales_activity_code}
              name={formData.sales_activity_name}
              onLookup={() => setModal('salesActivity', true)}
              onCodeChange={(v) => set({ sales_activity_code: v })}
            />
            <UnitField
              label="ค่าคอมพนักงานขาย"
              value={formData.sales_commission}
              onChange={(v) => set({ sales_commission: v })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
