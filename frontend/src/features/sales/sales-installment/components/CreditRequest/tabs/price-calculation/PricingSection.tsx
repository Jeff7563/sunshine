import { FormField as Field, LookupField } from '@/components/forms';
import { UnitInput } from '../../../../../components/SalesUI';
import type { PriceCalculationSectionProps } from '../../../SalesInstallmentContract/contractFormTypes';

export const PricingSection = ({
  formData,
  setModalOpen,
  setNum,
  readOnly,
}: PriceCalculationSectionProps) => (
  <div className="xl:col-span-5 space-y-3 p-4 bg-white rounded-xl border border-gray-100">
    <h4 className="text-sm font-bold text-gray-700 border-b pb-2">คำนวณราคาขาย</h4>

    <div className="space-y-3">
      <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">ราคาขาย</h5>
      <div className="grid grid-cols-3 gap-3">
        <Field label="ราคาขายก่อนภาษี" required>
          <UnitInput type="number" value={formData.cashPriceBeforeVat ?? ''} onChange={setNum('cashPriceBeforeVat')} unit="บาท" readOnly={readOnly} />
        </Field>
        <Field label="ภาษี" required>
          <UnitInput type="number" value={formData.cashPriceVat ?? ''} onChange={setNum('cashPriceVat')} unit="บาท" readOnly={readOnly} />
        </Field>
        <Field label="ราคารวมภาษี" required>
          <UnitInput type="number" value={formData.cashPriceWithVat ?? ''} onChange={setNum('cashPriceWithVat')} unit="บาท" readOnly={readOnly} />
        </Field>
      </div>
    </div>

    <div className="border-t pt-3 mt-3">
      <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">เงินดาวน์ (ขายส่งไฟแนนซ์+ขายเชื่อ)</h5>
      <div className="grid grid-cols-3 gap-3">
        <Field label="เงินดาวน์ก่อน VAT" required>
          <UnitInput type="number" value={formData.downPaymentBeforeVat ?? ''} onChange={setNum('downPaymentBeforeVat')} unit="บาท" readOnly={readOnly} />
        </Field>
        <Field label="ภาษีเงินดาวน์" required>
          <UnitInput type="number" value={formData.downPaymentVat ?? ''} onChange={setNum('downPaymentVat')} unit="บาท" readOnly={readOnly} />
        </Field>
        <Field label="เงินดาวน์รวม VAT" required>
          <UnitInput type="number" value={formData.downPaymentWithVat ?? ''} onChange={setNum('downPaymentWithVat')} unit="บาท" readOnly={readOnly} />
        </Field>
      </div>
    </div>

    <div className="border-t pt-3 mt-3 grid grid-cols-2 gap-3">
      <Field label="ราคาคงเหลือ" required>
        <UnitInput type="number" value={formData.principalBeforeVat ?? ''} onChange={setNum('principalBeforeVat')} unit="บาท" readOnly={readOnly} />
      </Field>
      <Field label="ยอดจัด" required>
        <UnitInput type="number" value={formData.principalWithVat ?? ''} onChange={setNum('principalWithVat')} unit="บาท" readOnly={readOnly} />
      </Field>
    </div>

    <div className="grid grid-cols-2 gap-3">
      <Field label="จำนวนงวด" required>
        <UnitInput type="number" value={formData.installmentMonths ?? ''} onChange={setNum('installmentMonths')} unit="งวด" readOnly={readOnly} />
      </Field>
      <Field label="ค่างวดละ" required>
        <UnitInput type="number" value={formData.installmentPerTermWithVat ?? ''} onChange={setNum('installmentPerTermWithVat')} unit="บาท" readOnly={readOnly} />
      </Field>
      <Field label="ชำระทุกวันที่" required>
        <input type="number" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.paymentDueDay ?? ''} onChange={setNum('paymentDueDay')} min={1} max={31} placeholder="ระบุวันที่ชำระ" readOnly={readOnly} />
      </Field>

      <Field label="อัตราดอกเบี้ย">
        <UnitInput type="number" value={formData.hirePurchaseInterestRate ?? ''} onChange={setNum('hirePurchaseInterestRate')} unit="%/เดือน" readOnly={readOnly} />
      </Field>
      <Field label="อัตราดอกเบี้ยร้อยละ (ต่อปี)">
        <UnitInput type="number" value={formData.interestRate ?? ''} onChange={setNum('interestRate')} unit="%/ปี" readOnly={readOnly} />
      </Field>
      <Field label="ดอกเบี้ยรวม">
        <UnitInput type="number" value={formData.totalInterest ?? ''} onChange={setNum('totalInterest')} unit="บาท" readOnly={readOnly} />
      </Field>
    </div>

    <div className="grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <Field label="แคมเปญ">
          <LookupField label="" value={formData.campaignCode} placeholder="เลือกแคมเปญ" onClick={() => setModalOpen?.('campaignCode', true)} compact={true} />
        </Field>
      </div>
      <Field label="จ่ายงวดล่วงหน้า" required>
        <UnitInput type="number" value={formData.prepaidInstallment ?? ''} onChange={setNum('prepaidInstallment')} unit="บาท" readOnly={readOnly} />
      </Field>
      <Field label="อัตรา Vat (%)" required>
        <UnitInput type="number" value={formData.vatRate ?? 7} onChange={setNum('vatRate')} unit="%" readOnly={readOnly} />
      </Field>
      <Field label="ยอดสุทธิที่ต้องชำระ" required>
        <UnitInput type="number" value={formData.netAmountToPay ?? ''} onChange={setNum('netAmountToPay')} unit="บาท" readOnly={readOnly} />
      </Field>
      <Field label="ค่านำพา" required>
        <UnitInput type="number" value={formData.referralFee ?? ''} onChange={setNum('referralFee')} unit="บาท" readOnly={readOnly} />
      </Field>
    </div>

    <Field label="เงินช่วยดาวน์">
      <UnitInput type="number" value={formData.helpDownPayment ?? ''} onChange={setNum('helpDownPayment')} unit="บาท" readOnly={readOnly} />
    </Field>

    <Field label="ผู้มีสิทธิ์อนุมัติเงินช่วยดาวน์">
      <LookupField label="" value={formData.helpDownPaymentApproverName || ''} placeholder="เลือกผู้มีสิทธิ์อนุมัติ" onClick={() => setModalOpen?.('helpDownPaymentApprover', true)} />
    </Field>
  </div>
);
