import { useState } from 'react';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { Card, CardHeader, Field, UnitInput, Divider } from '../../../components/SalesUI';
import { STYLES } from './constants';
import type { SalesInstallmentCreditRequestFormData } from '../../type';

interface FinanceTabProps {
  formData: SalesInstallmentCreditRequestFormData;
  setField: <K extends keyof SalesInstallmentCreditRequestFormData>(key: K, value: SalesInstallmentCreditRequestFormData[K]) => void;
}

export function FinanceTab({ formData, setField }: Readonly<FinanceTabProps>) {
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);

  const brandColumns = [
    { key: 'code', label: 'รหัสยี่ห้อ', width: '30%' },
    { key: 'name', label: 'ชื่อยี่ห้อ', width: '70%' },
  ];

  const mockBrands = [
    { id: 1, code: 'HONDA', name: 'Honda (ฮอนด้า)' },
    { id: 2, code: 'YAMAHA', name: 'Yamaha (ยามาฮ่า)' },
    { id: 3, code: 'SUZUKI', name: 'Suzuki (ซูซูกิ)' },
    { id: 4, code: 'KAWASAKI', name: 'Kawasaki (คาวาซากิ)' },
  ];

  return (
    <div className="space-y-6 bg-gray-50/40 p-6">
      <LookupModal
        open={isBrandModalOpen}
        title="ค้นหารหัสยี่ห้อ"
        columns={brandColumns}
        data={mockBrands}
        onSelect={(row) => setField('brand', row.code)}
        onClose={() => setIsBrandModalOpen(false)}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr_250px] xl:grid-cols-[350px_1fr_280px]">

        {/* 1. ข้อมูลรถ (Left) */}
        <Card>
          <CardHeader title="ข้อมูลรถ" />
          <div className="space-y-4 p-5">
            <Field label="ประเภท">
              <input
                className={STYLES.inputCls}
                value={formData.productType}
                onChange={(e: any) => setField('productType', e.target.value)}
              />
            </Field>
            <Field label="รหัสยี่ห้อ">
              <LookupField
                value={formData.brand}
                onClick={() => setIsBrandModalOpen(true)}
                placeholder="เลือกรหัสยี่ห้อ"
              />
            </Field>
            <Field label="รหัสรุ่น">
              <input
                className={STYLES.inputCls}
                value={formData.model}
                onChange={(e: any) => setField('model', e.target.value)}
              />
            </Field>
            <Field label="แบบ">
              <input
                className={STYLES.inputCls}
                value={formData.variant}
                onChange={(e: any) => setField('variant', e.target.value)}
              />
            </Field>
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
            <Divider />
            <Field label="ผู้ใช้รถ">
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
                    <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                      <input
                        type="radio"
                        name="carStatus"
                        checked={formData.carStatus === v}
                        onChange={() => setField('carStatus', v)}
                        className="h-4 w-4 accent-primary-500"
                      />
                      {v === 'new' ? 'ใหม่' : 'เก่า'}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
          </div>
        </Card>

        {/* 2. เงื่อนไขการเงิน (Middle) */}
        <Card>
          <CardHeader title="เงื่อนไขการเงิน" />
          <div className="space-y-4 p-5">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="ราคาขายสดรวม VAT" required>
                <UnitInput
                  placeholder="0" unit="บาท"
                  value={formData.cashPriceWithVat}
                  onChange={(e: any) => setField('cashPriceWithVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="เงินดาวน์รวม VAT" required>
                <UnitInput
                  placeholder="0" unit="บาท"
                  value={formData.downPaymentWithVat}
                  onChange={(e: any) => setField('downPaymentWithVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>

              <Field label="ราคาขายสดก่อน VAT">
                <UnitInput
                  value={formData.cashPriceBeforeVat}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('cashPriceBeforeVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="เงินดาวน์ก่อน VAT">
                <UnitInput
                  value={formData.downPaymentBeforeVat}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('downPaymentBeforeVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>

              <Field label="ยอดตั้งลูกหนี้ก่อน VAT">
                <UnitInput
                  value={formData.principalBeforeVat}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('principalBeforeVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="ยอดตั้งลูกหนี้รวม VAT">
                <UnitInput
                  value={formData.principalWithVat}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('principalWithVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
            </div>

            <Divider />

            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="ผ่อนจำนวน" required>
                <UnitInput
                  placeholder="0" unit="เดือน"
                  value={formData.installmentMonths}
                  onChange={(e: any) => setField('installmentMonths', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="อัตราดอกเบี้ยร้อยละ" required>
                <UnitInput
                  placeholder="0" unit="ต่อปี"
                  value={formData.interestRate}
                  onChange={(e: any) => setField('interestRate', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>

              <Field label="ผ่อนจำนวน" required>
                <UnitInput
                  placeholder="0" unit="งวด"
                  value={formData.installmentTerms}
                  onChange={(e: any) => setField('installmentTerms', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="ดอกเบี้ยรวม">
                <UnitInput
                  value={formData.totalInterest}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('totalInterest', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
            </div>

            <Divider />

            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="อัตราดอกเบี้ยปรับล่าช้า">
                <UnitInput
                  value={formData.hirePurchaseInterestRate}
                  placeholder="0" unit="ต่อเดือน"
                  onChange={(e: any) => setField('hirePurchaseInterestRate', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="ผ่อนงวดละก่อน Vat">
                <UnitInput
                  value={formData.installmentPerTermBeforeVat}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('installmentPerTermBeforeVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>

              <Field label="ราคาขายผ่อนก่อน Vat">
                <UnitInput
                  value={formData.installmentPriceBeforeVat}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('installmentPriceBeforeVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="ผ่อนงวดละรวมVat">
                <UnitInput
                  value={formData.installmentPerTermWithVat}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('installmentPerTermWithVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>

              <Field label="ราคาขายผ่อนรวม Vat">
                <UnitInput
                  value={formData.installmentPriceWithVat}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('installmentPriceWithVat', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="อัตรา Vat">
                <UnitInput
                  value={formData.vatRate}
                  placeholder="7" unit="%"
                  onChange={(e: any) => setField('vatRate', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
            </div>

            <Divider />

            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Field label="อัตราเบี้ยปรับล่าช้า" required>
                <UnitInput
                  placeholder="0" unit="ต่อเดือน"
                  value={formData.lateFeeRate}
                  onChange={(e: any) => setField('lateFeeRate', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="ชำระล่าช้าได้ไม่เกิน" required>
                <UnitInput
                  placeholder="0" unit="วัน"
                  value={formData.gracePeriodDays}
                  onChange={(e: any) => setField('gracePeriodDays', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
            </div>
          </div>
        </Card>

        {/* 3. ตั้งค่าการคำนวณและสรุปยอด (Right) */}
        <div className="space-y-6">
          <Card>
            <div className="space-y-4 p-5">
              <Field label="อัตราดอกเบี้ย">
                <div className="mt-2 flex gap-4">
                  {(['month', 'year'] as const).map((v) => (
                    <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                      <input
                        type="radio"
                        name="interestRatePeriod"
                        checked={formData.interestRatePeriod === v}
                        onChange={() => setField('interestRatePeriod', v)}
                        className="h-4 w-4 accent-primary-500"
                      />
                      {v === 'month' ? 'ต่อเดือน' : 'ต่อปี'}
                    </label>
                  ))}
                </div>
              </Field>
              <Divider />
              <Field label="คำนวณราคา">
                <div className="mt-2 grid grid-cols-2 gap-y-3">
                  {(['none', '1', '5', '10'] as const).map((v) => (
                    <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                      <input
                        type="radio"
                        name="roundType"
                        checked={formData.roundType === v}
                        onChange={() => setField('roundType', v)}
                        className="h-4 w-4 accent-primary-500"
                      />
                      {v === 'none' ? 'ไม่ปัด' : `ปัด ${v} บาท`}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
          </Card>

          <Card>
            <div className="space-y-4 p-5">
              <Field label="เงินต้นก่อน Vat">
                <UnitInput
                  value={formData.principalSummary}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('principalSummary', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="ภาษี">
                <UnitInput
                  value={formData.vatSummary}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('vatSummary', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Field label="ดอกผลก่อน Vat">
                <UnitInput
                  value={formData.interestSummary}
                  placeholder="0" unit="บาท"
                  onChange={(e: any) => setField('interestSummary', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
              <Divider />
              <Field label="รวมทั้งสัญญา">
                <UnitInput
                  value={formData.contractTotal}
                  placeholder="0" unit="บาท"
                  className="font-bold text-primary-600"
                  onChange={(e: any) => setField('contractTotal', Number(String(e.target.value).replace(/[^0-9.]/g, '')))}
                />
              </Field>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}

