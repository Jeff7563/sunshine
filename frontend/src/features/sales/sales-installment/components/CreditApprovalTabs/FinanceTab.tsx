import { Card, CardHeader, Field, UnitInput, Divider } from '../../../components/SalesUI';
import { STYLES } from './constants';
import type { SalesInstallmentCreditRequestFormData } from '../../type';

interface FinanceTabProps {
  formData: SalesInstallmentCreditRequestFormData;
  setField: <K extends keyof SalesInstallmentCreditRequestFormData>(key: K, value: SalesInstallmentCreditRequestFormData[K]) => void;
}

export function FinanceTab({ formData, setField }: Readonly<FinanceTabProps>) {
  return (
    <div className="space-y-6 bg-gray-50/40 p-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Left */}
        <Card>
          <CardHeader title="ผู้ค้ำประกัน" />
          <div className="space-y-4 p-6">
            <Field label="ประเภทสินค้า">
              <input
                className={STYLES.inputCls}
                value={formData.productType}
                onChange={(e: any) => setField('productType', e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="สถานะภาพรถ">
                <input
                  className={STYLES.inputCls}
                  value={formData.brand}
                  onChange={(e: any) => setField('brand', e.target.value)}
                />
              </Field>
              <Field label="หมายเหตุ">
                <input
                  className={STYLES.inputCls}
                  value={formData.model}
                  onChange={(e: any) => setField('model', e.target.value)}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="สี">
                <input
                  className={STYLES.inputCls}
                  value={formData.color}
                  onChange={(e: any) => setField('color', e.target.value)}
                />
              </Field>
              <Field label="ขนาด">
                <input
                  className={STYLES.inputCls}
                  value={formData.size}
                  onChange={(e: any) => setField('size', e.target.value)}
                />
              </Field>
            </div>
            <Divider />
            <Field label="หมายเหตุ">
              <input
                className={STYLES.inputCls}
                value={formData.vehicleUser}
                onChange={(e: any) => setField('vehicleUser', e.target.value)}
              />
            </Field>
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <Field label="สถานะภาพรถ">
                <div className="mt-2 flex gap-6">
                  {(['new', 'old'] as const).map((v) => (
                    <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-bold text-gray-600">
                      <input
                        type="radio"
                        name="carStatus"
                        checked={formData.carStatus === v}
                        onChange={() => setField('carStatus', v)}
                        className="h-4 w-4 accent-orange-500"
                      />
                      {v === 'new' ? 'รถใหม่' : 'รถเก่า'}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
          </div>
        </Card>

        {/* Right */}
        <Card>
          <CardHeader title="หลักทรัพย์" />
          <div className="space-y-4 p-6">
            <div className="grid grid-cols-2 gap-4">
              <Field label="ราคาขายสดรวม VAT" required>
                <UnitInput
                  type="number" placeholder="0" unit="งวด"
                  value={formData.cashPriceWithVat}
                  onChange={(e: any) => setField('cashPriceWithVat', Number(e.target.value || 0))}
                />
              </Field>
              <Field label="ราคาขายสดรวม VAT" required>
                <UnitInput
                  type="number" placeholder="0" unit="งวด"
                  value={formData.downPaymentWithVat}
                  onChange={(e: any) => setField('downPaymentWithVat', Number(e.target.value || 0))}
                />
              </Field>
              <Field label="ราคาขายสดก่อน VAT">
                <UnitInput value={formData.cashPriceBeforeVat} placeholder="0" unit="งวด" readOnly />
              </Field>
              <Field label="ราคาขายสดก่อน VAT">
                <UnitInput value={formData.downPaymentBeforeVat} placeholder="0" unit="งวด" readOnly />
              </Field>
              <Field label="ยอดตั้งลูกหนี้ก่อน VAT">
                <UnitInput value={formData.principalBeforeVat} placeholder="0" unit="งวด" readOnly />
              </Field>
              <Field label="ยอดตั้งลูกหนี้รวม VAT">
                <UnitInput value={formData.principalWithVat} placeholder="0" unit="งวด" readOnly />
              </Field>
            </div>
            <Divider />
            <div className="grid grid-cols-3 gap-4">
              <Field label="ผ่อนจำนวน" required>
                <UnitInput
                  type="number" placeholder="0" unit="เดือน"
                  value={formData.installmentMonths}
                  onChange={(e: any) => setField('installmentMonths', Number(e.target.value || 0))}
                />
              </Field>
              <Field label="หมายเหตุ" required>
                <UnitInput
                  type="number" placeholder="0" unit="งวด"
                  value={formData.installmentTerms}
                  onChange={(e: any) => setField('installmentTerms', Number(e.target.value || 0))}
                />
              </Field>
              <Field label="ดอกเบี้ยร้อยละ" required>
                <UnitInput
                  type="number" placeholder="0" unit="เดือน"
                  value={formData.interestRate}
                  onChange={(e: any) => setField('interestRate', Number(e.target.value || 0))}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="พนักงานสินเชื่อ">
                <UnitInput value={formData.hirePurchaseInterestRate} placeholder="0" unit="ต่อเดือน" readOnly />
              </Field>
              <Field label="ดอกเบี้ยรวม">
                <UnitInput value={formData.totalInterest} placeholder="0" unit="งวด" readOnly />
              </Field>
              <Field label="ราคาขายผ่อนก่อน VAT">
                <UnitInput value={formData.installmentPriceBeforeVat} placeholder="0" unit="งวด" readOnly />
              </Field>
              <Field label="ราคาขายสดก่อน VAT">
                <UnitInput value={formData.installmentPerTermBeforeVat} placeholder="0" unit="งวด" readOnly />
              </Field>
              <Field label="ราคาขายผ่อนรวม VAT">
                <UnitInput value={formData.installmentPriceWithVat} placeholder="0" unit="งวด" readOnly />
              </Field>
              <Field label="ราคาขายสดรวม VAT">
                <UnitInput value={formData.installmentPerTermWithVat} placeholder="0" unit="งวด" readOnly />
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Field label="อัตรา VAT">
                <UnitInput value={formData.vatRate} placeholder="7" unit="%" readOnly />
              </Field>
              <Field label="เลขที่ใบคำขอ" required>
                <UnitInput
                  type="number" placeholder="0" unit="ต่อเดือน"
                  value={formData.lateFeeRate}
                  onChange={(e: any) => setField('lateFeeRate', Number(e.target.value || 0))}
                />
              </Field>
              <Field label="เลขที่ใบคำขอ" required>
                <UnitInput
                  type="number" placeholder="0" unit="งวด"
                  value={formData.gracePeriodDays}
                  onChange={(e: any) => setField('gracePeriodDays', Number(e.target.value || 0))}
                />
              </Field>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
