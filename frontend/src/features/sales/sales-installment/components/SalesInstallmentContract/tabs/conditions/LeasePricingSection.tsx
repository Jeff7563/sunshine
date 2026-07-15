/**
 * บล็อกราคาและเงื่อนไขผ่อน:
 * ราคาขายมาตรฐาน, ราคาผ่อน+อุปกรณ์, เงินดาวน์, จำนวนงวด,
 * ใบกำกับเงินดาวน์, สรุปค่างวด/ราคาขายสด/ดอกผล
 */
import DatePicker from '@/components/forms/DatePicker';
import { FormField as Field } from '@/components';
import Button from '@/components/forms/Button';
import {
  INST_INPUT as inputCls,
  INST_LOOKUP_BTN,
} from '../../installmentFormStyles';
import { TbCalculator, TbListDetails } from 'react-icons/tb';
import { fmt } from './helpers';
import { SummaryValue } from './SummaryValue';
import { UnitField } from './UnitField';
import type {
  ContractFormSet,
  SalesInstallmentContractFormData,
} from '../../contractFormTypes';

type LeasePricingSectionProps = {
  formData: SalesInstallmentContractFormData;
  set: ContractFormSet;
  grandTotal: number;
  accessoryTotal: number;
};

export const LeasePricingSection = ({
  formData,
  set,
  grandTotal,
  accessoryTotal,
}: LeasePricingSectionProps) => {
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
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <UnitField
          label="ราคาขายมาตรฐาน"
          value={formData.vehicle_price}
          onChange={(v) => set({ vehicle_price: v })}
          unit="บาท"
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
          <DatePicker value={formData.down_payment_receipt_date} onChange={(val) => set({ down_payment_receipt_date: val })} />
        </Field>
        <div className="flex items-end">
          <Button
            variant="outline"
            size="sm"
            icon={TbListDetails}
            className="w-full h-[42px]"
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
            รายละเอียดค่างวด
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryValue
          label="ค่างวดงวดแรก"
          value={formData.first_monthly_payment}
          tone="green"
          onChange={(v) => set({ first_monthly_payment: v })}
          unit="บาท"
        />
        <SummaryValue
          label="งวดต่อไป"
          value={formData.next_monthly_payment}
          tone="green"
          onChange={(v) => set({ next_monthly_payment: v })}
          unit="บาท"
        />
        <SummaryValue
          label="ราคาขายสดสุทธิ"
          value={netCash}
          tone="green"
          onChange={(v) => set({ net_cash_price: v })}
          unit="บาท"
        />
        <SummaryValue
          label="ค่างวดสุดท้าย+ภาษี"
          value={formData.last_monthly_payment}
          tone="teal"
          onChange={(v) => set({ last_monthly_payment: v })}
          unit="บาท"
        />
        <SummaryValue
          label="ราคาขายหน้าร้าน+Vat"
          value={storefrontPrice}
          tone="teal"
          onChange={(v) => set({ storefront_price_with_vat: v })}
          unit="บาท"
        />
        <SummaryValue
          label="ดอกผลเช่าซื้อ"
          value={formData.interest_amount}
          tone="teal"
          onChange={(v) => set({ interest_amount: v })}
          unit="บาท"
        />
      </div>
      <p className="text-xs text-gray-400">
        อุปกรณ์รวม {fmt(accessoryTotal ?? 0)} บาท · ยอดผ่อน+อุปกรณ์ {fmt(installmentTotal)} บาท
      </p>
    </>
  );
};
