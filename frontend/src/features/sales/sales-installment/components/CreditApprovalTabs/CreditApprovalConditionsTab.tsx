import { FormField as Field } from '@/components';
import { INST_GRID, INST_INPUT_RO } from '../SalesInstallmentContract/installmentFormStyles';
import { fmtMoney } from '@/regionAPI/sl/pageHooks/sales-installment/utils/creditApprovalUtils';
import type { SalesInstallmentCreditRequestFormData } from '@/regionAPI/sl/pageHooks/sales-installment/type';

const Ro = ({ value }: { value: string | number }) => (
  <input type="text" readOnly value={String(value ?? '')} className={INST_INPUT_RO} />
);

interface CreditApprovalConditionsTabProps {
  formData: SalesInstallmentCreditRequestFormData;
  hasSelection: boolean;
}

export const CreditApprovalConditionsTab = ({ formData, hasSelection }: CreditApprovalConditionsTabProps) => {
  if (!hasSelection) {
    return (
      <p className="text-sm text-slate-400 py-8 text-center">เลือกรายการใบคำขอสินเชื่อจากแท็บรายการก่อน</p>
    );
  }

  return (
    <div className="space-y-4">
      <fieldset className="rounded-lg border border-slate-200 p-3 sm:p-4">
        <legend className="px-2 text-xs font-semibold text-slate-600">ข้อมูลสินค้า / รถ</legend>
        <div className={INST_GRID}>
          <Field label="ประเภท"><Ro value={formData.productType} /></Field>
          <Field label="ยี่ห้อ"><Ro value={formData.brand} /></Field>
          <Field label="รุ่น"><Ro value={formData.model} /></Field>
          <Field label="แบบ"><Ro value={formData.variant} /></Field>
          <Field label="สี"><Ro value={formData.color} /></Field>
          <Field label="ขนาด"><Ro value={formData.size} /></Field>
          <Field label="ผู้ใช้รถ"><Ro value={formData.vehicleUser} /></Field>
          <Field label="สภาพรถ"><Ro value={formData.carStatus === 'new' ? 'ใหม่' : 'เก่า'} /></Field>
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-slate-200 p-3 sm:p-4">
        <legend className="px-2 text-xs font-semibold text-slate-600">เงื่อนไขการผ่อน</legend>
        
        {/* VAT Calculation Section - Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 mb-4">
          
          {/* Main Form Grid */}
          <div className={`${INST_GRID} gap-y-3`}>
            {/* Row 1: Cash Price */}
            <Field label="ราคาขายสดรวม VAT"><Ro value={fmtMoney(formData.cashPriceWithVat)} /></Field>
            <Field label="เงินรับรวม VAT"><Ro value={fmtMoney(formData.downPaymentWithVat)} /></Field>
            <Field label="ยอดตั้งลูกหนี้รวม VAT"><Ro value={fmtMoney(formData.principalWithVat)} /></Field>

            {/* Row 2: Before VAT */}
            <Field label="ราคาขายสดก่อน VAT"><Ro value={fmtMoney(formData.cashPriceBeforeVat)} /></Field>
            <Field label="เงินรับก่อน VAT"><Ro value={fmtMoney(formData.downPaymentBeforeVat)} /></Field>
            <Field label="ยอดตั้งลูกหนี้ก่อน VAT"><Ro value={fmtMoney(formData.principalBeforeVat)} /></Field>

            {/* Row 3: Installment Price */}
            <Field label="ราคาขายผ่อนรวม VAT"><Ro value={fmtMoney(formData.installmentPriceWithVat)} /></Field>
            <Field label="ผ่อนงวดละรวม VAT"><Ro value={fmtMoney(formData.installmentPerTermWithVat)} /></Field>
            <Field label="VAT (%)"><Ro value={formData.vatRate} /></Field>

            {/* Row 4: Before VAT Installment */}
            <Field label="ราคาขายผ่อนก่อน VAT"><Ro value={fmtMoney(formData.installmentPriceBeforeVat)} /></Field>
            <Field label="ผ่อนงวดละก่อน VAT"><Ro value={fmtMoney(formData.installmentPerTermBeforeVat)} /></Field>
            <Field label="ยอดรวมสัญญา"><Ro value={fmtMoney(formData.contractTotal)} /></Field>

            {/* Row 5: Interest & Fees */}
            <Field label="อัตราดอกเบี้ย (%/ปี)"><Ro value={formData.interestRate} /></Field>
            <Field label="ดอกเบี้ยเช่าซื้อ (%/เดือน)"><Ro value={formData.hirePurchaseInterestRate} /></Field>
            <Field label="ดอกเบี้ยรวม"><Ro value={fmtMoney(formData.totalInterest)} /></Field>

            {/* Row 6: Installment Details */}
            <Field label="ผ่อน (เดือน)"><Ro value={formData.installmentMonths} /></Field>
            <Field label="ผ่อน (งวด)"><Ro value={formData.installmentTerms} /></Field>
            <Field label="บริษัทไฟแนนซ์"><Ro value={formData.financeCompany} /></Field>
          </div>

          {/* Right Panel - Rounding Options */}
          <div className="space-y-3">
            <div className="bg-slate-50 rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-semibold text-slate-600 mb-2">ทีเศษนิยม</p>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs">
                  <input type="radio" name="rounding" readOnly className="accent-primary-500" />
                  <span className="text-slate-600">ไม่มี</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="radio" name="rounding" readOnly className="accent-primary-500" />
                  <span className="text-slate-600">มี 5 บาท</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="radio" name="rounding" readOnly className="accent-primary-500" />
                  <span className="text-slate-600">มี 1 บาท</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="radio" name="rounding" readOnly className="accent-primary-500" />
                  <span className="text-slate-600">มี 10 บาท</span>
                </label>
              </div>
            </div>

            <div className="bg-slate-50 rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-semibold text-slate-600 mb-2">ข้อมูลอื่นฯ</p>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" readOnly className="accent-primary-500" />
                  <span className="text-slate-600">ข้อเอิน</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" readOnly className="accent-primary-500" />
                  <span className="text-slate-600">ข้อมี</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Fields Section */}
        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold text-slate-600 mb-3">ข้อมูลเพิ่มเติม</p>
          <div className={INST_GRID}>
            <Field label="อัตราค่าปรับเสีย"><Ro value={formData.lateFeeRate} /></Field>
            <Field label="วันพักชำระหนี้"><Ro value={formData.gracePeriodDays} /></Field>
            <Field label="ยอดรวม (ตั้งลูกหนี้)"><Ro value={fmtMoney(formData.principalSummary)} /></Field>
            <Field label="รวม VAT"><Ro value={fmtMoney(formData.vatSummary)} /></Field>
            <Field label="รวม ดอกเบี้ย"><Ro value={fmtMoney(formData.interestSummary)} /></Field>
          </div>

          <div className="mt-3">
            <Field label="หมายเหตุ" className="sm:col-span-2 lg:col-span-3">
              <textarea readOnly value={formData.remarks || ''} className={`${INST_INPUT_RO} min-h-[72px] resize-none`} />
            </Field>
          </div>
        </div>
      </fieldset>
    </div>
  );
};
