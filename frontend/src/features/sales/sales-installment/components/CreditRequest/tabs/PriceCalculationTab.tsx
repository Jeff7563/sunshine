import { FormField as Field, LookupField } from '@/components/forms';
import { Button } from '@/components';
import { UnitInput } from '../../../../components/SalesUI';
import { TbCalculator } from 'react-icons/tb';

export const PriceCalculationTab = ({ formState, setModalOpen, options, readOnly }: any) => {
  const { formData, setField, handleCalculate } = formState;
  const { roundOptions } = options;

  const setNum = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setField(key, e.target.value === '' ? 0 : Number(e.target.value));

  return (
    <fieldset
      disabled={readOnly}
      className={`animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Product / Vehicle */}
        <div className="xl:col-span-3 space-y-4 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลสินค้า / รถ</h4>

          <Field label="ประเภท" required>
            <LookupField label="" value={formData.productType} placeholder="เลือกประเภท" onClick={() => setModalOpen?.('productType', true)} />
          </Field>
          <Field label="รหัสยี่ห้อ" required>
            <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen?.('brand', true)} />
          </Field>
          <Field label="รหัสรุ่น" required>
            <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen?.('model', true)} />
          </Field>
          <Field label="แบบ">
            <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => setModalOpen?.('variant', true)} />
          </Field>
          <Field label="สี">
            <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen?.('color', true)} />
          </Field>
          <Field label="ขนาด">
            <LookupField label="" value={formData.size} placeholder="เลือกขนาด" onClick={() => setModalOpen?.('size', true)} />
          </Field>
          <Field label="ผู้ใช้รถ">
            <LookupField label="" value={formData.vehicleUser} placeholder="เลือกผู้ใช้รถ" onClick={() => setModalOpen?.('vehicleUser', true)} />
          </Field>

          <Field label="สถานะภาพรถ">
            <div className="flex gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="carStatus" className="text-primary-500 focus:ring-primary-500 w-4 h-4" checked={formData.carStatus === 'new' || !formData.carStatus} onChange={() => setField('carStatus', 'new')} />
                <span className="text-sm font-medium text-gray-700">ใหม่</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="carStatus" className="text-primary-500 focus:ring-primary-500 w-4 h-4" checked={formData.carStatus === 'old'} onChange={() => setField('carStatus', 'old')} />
                <span className="text-sm font-medium text-gray-700">เก่า</span>
              </label>
            </div>
          </Field>
        </div>

        {/* Middle: Financial Calculations */}
        <div className="xl:col-span-5 space-y-3 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">คำนวณราคาขาย</h4>

          <div className="grid grid-cols-2 gap-3">
            <Field label="ราคาขายสดรวม VAT" required>
              <UnitInput type="number" value={formData.cashPriceWithVat ?? ''} onChange={setNum('cashPriceWithVat')} unit="บาท" readOnly={readOnly} />
            </Field>
            <Field label="ราคาขายสดก่อน VAT" required>
              <UnitInput type="number" value={formData.cashPriceBeforeVat ?? ''} onChange={setNum('cashPriceBeforeVat')} unit="บาท" readOnly={readOnly} />
            </Field>
            <Field label="เงินดาวน์รวม VAT" required>
              <UnitInput type="number" value={formData.downPaymentWithVat ?? ''} onChange={setNum('downPaymentWithVat')} unit="บาท" readOnly={readOnly} />
            </Field>
            <Field label="เงินดาวน์ก่อน VAT" required>
              <UnitInput type="number" value={formData.downPaymentBeforeVat ?? ''} onChange={setNum('downPaymentBeforeVat')} unit="บาท" readOnly={readOnly} />
            </Field>
            <Field label="ยอดตั้งลูกหนี้ก่อน VAT" required>
              <UnitInput type="number" value={formData.principalBeforeVat ?? ''} onChange={setNum('principalBeforeVat')} unit="บาท" readOnly={readOnly} />
            </Field>
            <Field label="ยอดตั้งลูกหนี้รวม VAT" required>
              <UnitInput type="number" value={formData.principalWithVat ?? ''} onChange={setNum('principalWithVat')} unit="บาท" readOnly={readOnly} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="ผ่อนจำนวน (เดือน)" required>
              <UnitInput type="number" value={formData.installmentMonths ?? ''} onChange={setNum('installmentMonths')} unit="เดือน" readOnly={readOnly} />
            </Field>
            <Field label="ผ่อนจำนวน (งวด)" required>
              <UnitInput type="number" value={formData.installmentTerms ?? ''} onChange={setNum('installmentTerms')} unit="งวด" readOnly={readOnly} />
            </Field>
            <Field label="อัตราดอกเบี้ยเช่าซื้อ (ต่อเดือน)">
              <UnitInput type="number" value={formData.hirePurchaseInterestRate ?? ''} onChange={setNum('hirePurchaseInterestRate')} unit="%/เดือน" readOnly={readOnly} />
            </Field>
            <Field label="อัตราดอกเบี้ยร้อยละ (ต่อปี)">
              <UnitInput type="number" value={formData.interestRate ?? ''} onChange={setNum('interestRate')} unit="%/ปี" readOnly={readOnly} />
            </Field>
          </div>

          <Field label="ดอกเบี้ยรวม">
            <UnitInput type="number" value={formData.totalInterest ?? ''} onChange={setNum('totalInterest')} unit="บาท" readOnly={readOnly} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="ราคาขายผ่อนก่อน Vat">
              <UnitInput type="number" value={formData.installmentPriceBeforeVat ?? ''} onChange={setNum('installmentPriceBeforeVat')} unit="บาท" readOnly={readOnly} />
            </Field>
            <Field label="ราคาขายผ่อนรวม Vat">
              <UnitInput type="number" value={formData.installmentPriceWithVat ?? ''} onChange={setNum('installmentPriceWithVat')} unit="บาท" readOnly={readOnly} />
            </Field>
            <Field label="ผ่อนงวดละก่อน Vat">
              <UnitInput type="number" value={formData.installmentPerTermBeforeVat ?? ''} onChange={setNum('installmentPerTermBeforeVat')} unit="บาท" readOnly={readOnly} />
            </Field>
            <Field label="ผ่อนงวดละรวม Vat">
              <UnitInput type="number" value={formData.installmentPerTermWithVat ?? ''} onChange={setNum('installmentPerTermWithVat')} unit="บาท" readOnly={readOnly} />
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Field label="อัตรา Vat (%)">
              <UnitInput type="number" value={formData.vatRate ?? ''} onChange={setNum('vatRate')} unit="%" readOnly={readOnly} />
            </Field>
            <Field label="อัตราเบี้ยปรับล่าช้า (ต่อเดือน)">
              <UnitInput type="number" value={formData.lateFeeRate ?? ''} onChange={setNum('lateFeeRate')} unit="%" readOnly={readOnly} />
            </Field>
            <Field label="ชำระล่าช้าได้ไม่เกิน (วัน)">
              <UnitInput type="number" value={formData.gracePeriodDays ?? ''} onChange={setNum('gracePeriodDays')} unit="วัน" readOnly={readOnly} />
            </Field>
          </div>
        </div>

        {/* Right: Settings & Summary */}
        <div className="xl:col-span-4 space-y-4 p-4 bg-white rounded-xl border border-gray-100 flex flex-col">
          <Field label="อัตราดอกเบี้ย">
            <div className="flex gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="interestRatePeriod" className="text-primary-500 focus:ring-primary-500 w-4 h-4" checked={formData.interestRatePeriod === 'month' || !formData.interestRatePeriod} onChange={() => setField('interestRatePeriod', 'month')} />
                <span className="text-sm font-medium text-gray-700">ต่อเดือน</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="interestRatePeriod" className="text-primary-500 focus:ring-primary-500 w-4 h-4" checked={formData.interestRatePeriod === 'year'} onChange={() => setField('interestRatePeriod', 'year')} />
                <span className="text-sm font-medium text-gray-700">ต่อปี</span>
              </label>
            </div>
          </Field>

          <Field label="คำนวณราคา (ปัดเศษ)">
            <div className="grid grid-cols-2 gap-2 pt-1">
              {(roundOptions || []).map((opt: { value: string; label: string }) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="roundType" className="text-primary-500 focus:ring-primary-500 w-4 h-4" checked={(formData.roundType || 'none') === opt.value} onChange={() => setField('roundType', opt.value)} />
                  <span className="text-sm text-gray-700">{opt.label}</span>
                </label>
              ))}
            </div>
          </Field>

          <div className="mt-2 p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3 flex-1">
            <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider">สรุปยอดสัญญา</h5>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">เงินต้นก่อน Vat</span>
              <span className="font-bold text-gray-800">{(Number(formData.principalSummary) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">ภาษี</span>
              <span className="font-bold text-gray-800">{(Number(formData.vatSummary) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">ดอกผลก่อน Vat</span>
              <span className="font-bold text-gray-800">{(Number(formData.interestSummary) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</span>
            </div>
            <div className="flex justify-between items-center text-sm pt-2 border-t border-gray-200">
              <span className="font-bold text-primary-700">รวมทั้งสัญญา</span>
              <span className="font-black text-primary-600 text-base">{(Number(formData.contractTotal) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</span>
            </div>
          </div>

          <Button variant="primary" icon={TbCalculator} className="w-full mt-auto" onClick={handleCalculate}>
            คำนวณ
          </Button>
        </div>
      </div>
    </fieldset>
  );
};
