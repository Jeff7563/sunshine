import { FormField as Field } from '@/components/forms';
import { Button } from '@/components';
import { UnitInput } from '../../../../../components/SalesUI';
import { TbCalculator } from 'react-icons/tb';
import type { PriceCalculationSectionProps } from '../../../SalesInstallmentContract/contractFormTypes';

export const PaymentSummarySection = ({
  formData,
  setField,
  setNum,
  readOnly,
  roundOptions,
  handleCalculate,
}: PriceCalculationSectionProps) => (
  <div className="xl:col-span-4 space-y-4 p-4 bg-white rounded-xl border border-gray-100 flex flex-col">
    <Field label="ประเภทชำระ">
      <select
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
        value={formData.paymentType || ''}
        onChange={(e) => setField('paymentType', e.target.value)}
      >
        <option value="">เลือกประเภทชำระ</option>
        <option value="cash">เงินสด</option>
        <option value="transfer">โอนเงิน</option>
        <option value="cheque">เช็ค</option>
      </select>
    </Field>

    <Field label="จำนวนเงิน">
      <UnitInput type="number" value={formData.paymentAmount ?? ''} onChange={setNum('paymentAmount')} unit="บาท" readOnly={readOnly} />
    </Field>

    <Field label="ทะเบียน+พรบ.">
      <div className="flex gap-4 pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="registrationType"
            className="mt-0.5 accent-primary-500 w-4 h-4"
            checked={formData.registrationType === 'shop' || !formData.registrationType}
            onChange={() => setField('registrationType', 'shop')}
          />
          <span className="text-sm font-medium text-gray-700">ร้านออกให้</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="registrationType"
            className="mt-0.5 accent-primary-500 w-4 h-4"
            checked={formData.registrationType === 'self'}
            onChange={() => setField('registrationType', 'self')}
          />
          <span className="text-sm font-medium text-gray-700">จ่ายเอง</span>
        </label>
      </div>
      {/* ประเภทประกัน */}
      <div className="mt-2">
        <input
          type="text"
          list="registration-insurance-type-list"
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[38px]"
          value={formData.registrationInsuranceType || ''}
          onChange={(e) => setField('registrationInsuranceType', e.target.value)}
          placeholder="ประเภทประกัน (เลือกหรือพิมพ์เอง)"
          readOnly={readOnly}
        />
        <datalist id="registration-insurance-type-list">
          <option value="ประกันชั้น 1" />
          <option value="ประกันชั้น 2" />
          <option value="ประกันชั้น 2+" />
          <option value="ประกันชั้น 3" />
          <option value="ประกันชั้น 3+" />
          <option value="พรบ.อย่างเดียว" />
        </datalist>
      </div>
      {formData.registrationType === 'self' ? (
        <div className="mt-2">
          <UnitInput type="number" value={formData.registrationPrice ?? ''} onChange={setNum('registrationPrice')} placeholder="ระบุราคา" unit="บาท" readOnly={readOnly} />
        </div>
      ) : (
        <div className="flex items-center gap-2 mt-2">
          <input
            type="number"
            className="flex-grow rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
            value={formData.registrationYears ?? 1}
            onChange={setNum('registrationYears')}
            placeholder="ระบุจำนวนปีคุ้มครอง"
            readOnly={readOnly}
          />
          <span className="text-xs text-gray-500 whitespace-nowrap">ปีที่คุ้มครอง</span>
        </div>
      )}
    </Field>

    <Field label="ประกันรถหาย">
      <div className="flex gap-4 pt-1 mb-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="insuranceType"
            className="mt-0.5 accent-primary-500 w-4 h-4"
            checked={formData.insuranceType === 'shop' || !formData.insuranceType}
            onChange={() => setField('insuranceType', 'shop')}
          />
          <span className="text-sm font-medium text-gray-700">ร้านออกให้</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="insuranceType"
            className="mt-0.5 accent-primary-500 w-4 h-4"
            checked={formData.insuranceType === 'self'}
            onChange={() => setField('insuranceType', 'self')}
          />
          <span className="text-sm font-medium text-gray-700">จ่ายเอง</span>
        </label>
      </div>
      {/* ประเภทประกันรถหาย */}
      <div className="mt-1 mb-2">
        <input
          type="text"
          list="lost-car-insurance-type-list"
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[38px]"
          value={formData.lostCarInsuranceType || ''}
          onChange={(e) => setField('lostCarInsuranceType', e.target.value)}
          placeholder="ประเภทประกัน (เลือกหรือพิมพ์เอง)"
          readOnly={readOnly}
        />
        <datalist id="lost-car-insurance-type-list">
          <option value="ประกันชั้น 1" />
          <option value="ประกันชั้น 2" />
          <option value="ประกันชั้น 2+" />
          <option value="ประกันชั้น 3" />
          <option value="ประกันชั้น 3+" />
          <option value="ประกันรถหายอย่างเดียว" />
          <option value="ประกันภัยรถยนต์" />
        </datalist>
      </div>
      <div className="flex items-center gap-2 mt-2">
        <input
          type="number"
          className="flex-grow rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
          value={formData.insuranceYears ?? 1}
          onChange={setNum('insuranceYears')}
          placeholder="ระบุจำนวนปี"
          readOnly={readOnly}
        />
        <span className="text-xs text-gray-500 whitespace-nowrap">จำนวนปีที่เอาประกัน</span>
      </div>
    </Field>

    <Field label="อัตราดอกเบี้ย">
      <div className="flex gap-4 pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="radio" name="interestRatePeriod" className="mt-0.5 accent-primary-500 w-4 h-4" checked={formData.interestRatePeriod === 'month' || !formData.interestRatePeriod} onChange={() => setField('interestRatePeriod', 'month')} />
          <span className="text-sm font-medium text-gray-700">ต่อเดือน</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="radio" name="interestRatePeriod" className="mt-0.5 accent-primary-500 w-4 h-4" checked={formData.interestRatePeriod === 'year'} onChange={() => setField('interestRatePeriod', 'year')} />
          <span className="text-sm font-medium text-gray-700">ต่อปี</span>
        </label>
      </div>
    </Field>

    <Field label="คำนวณราคา (ปัดเศษ)">
      <div className="grid grid-cols-2 gap-2 pt-1">
        {(roundOptions || []).map((opt: { value: string; label: string }) => (
          <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="roundType" className="mt-0.5 accent-primary-500 w-4 h-4" checked={(formData.roundType || 'none') === opt.value} onChange={() => setField('roundType', opt.value)} />
            <span className="text-sm text-gray-700">{opt.label}</span>
          </label>
        ))}
      </div>
    </Field>
    <div className="mt-2 p-4 bg-blue-50/50 rounded-xl border border-blue-100 space-y-3">
      <h5 className="text-xs font-bold text-blue-800 uppercase tracking-wider">รายละเอียดการจอง</h5>
      <div className="flex justify-between items-center text-sm">
        <span className="text-blue-700 font-semibold">เลขที่ใบจอง</span>
        <span className="font-bold text-gray-800">{formData.bookingNo || '-'}</span>
      </div>
      <div className="flex justify-between items-center text-sm">
        <span className="text-blue-700 font-semibold">ลูกค้า</span>
        <span className="font-bold text-gray-800">{formData.customerName || '-'}</span>
      </div>
      <div className="flex justify-between items-center text-sm">
        <span className="text-blue-700 font-semibold">จำนวนเงินจอง</span>
        <span className="font-bold text-green-700">{(Number(formData.bookingAmount) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</span>
      </div>
      <div className="flex justify-between items-center text-sm">
        <span className="text-blue-700 font-semibold">วันที่จอง</span>
        <span className="font-bold text-gray-800">{formData.bookingDate || '-'}</span>
      </div>
    </div>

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
);
