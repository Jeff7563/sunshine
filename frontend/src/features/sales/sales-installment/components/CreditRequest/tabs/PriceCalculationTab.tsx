import { FormField as Field, LookupField } from '@/components/forms';
import { Button } from '@/components';
import { UnitInput } from '../../../../components/SalesUI';
import { TbCalculator } from 'react-icons/tb';
import { useState } from 'react';

export const PriceCalculationTab = ({ formState, setModalOpen, options, readOnly }: any) => {
  const { formData, setField, handleCalculate, setActiveTradeInIndex } = formState;
  const { roundOptions } = options;
  const [showUserModal, setShowUserModal] = useState(false);

  const setNum = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setField(key, e.target.value === '' ? 0 : Number(e.target.value));

  return (
    <fieldset
      disabled={readOnly}
      className={`animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Product / Vehicle */}
        <div className="xl:col-span-3 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลสินค้า / รถ</h4>

          <Field label="เลขตัวถัง" required>
            <LookupField label="" value={formData.chassisNo} placeholder="เลือกเลขตัวถัง" onClick={() => setModalOpen?.('chassisNo', true)} compact={true} />
          </Field>
          <Field label="เลขเครื่อง" required>
            <input type="text" className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[38px]" value={formData.engineNo || ''} onChange={(e) => setField('engineNo', e.target.value)} />
          </Field>
          <Field label="ยี่ห้อ" required>
            <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen?.('brand', true)} compact={true} />
          </Field>
          <Field label="รุ่น" required>
            <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen?.('model', true)} compact={true} />
          </Field>
          <Field label="แบบ" required>
            <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => setModalOpen?.('variant', true)} compact={true} />
          </Field>
          <Field label="สี">
            <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen?.('color', true)} compact={true} />
          </Field>
          <Field label="ขนาดCC.">
            <input type="text" className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[38px]" value={formData.cc || ''} onChange={(e) => setField('cc', e.target.value)} />
          </Field>
          <Field label="การใช้รถ">
            <div className="flex gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="vehicleUserType"
                  className="mt-0.5 accent-primary-500 w-4 h-4"
                  checked={formData.vehicleUserType === 'self' || !formData.vehicleUserType}
                  onChange={() => {
                    setField('vehicleUserType', 'self');
                    setField('vehicleUser', formData.customerName || 'ลูกค้าหลัก');
                  }}
                />
                <span className="text-sm font-medium text-gray-700">ใช้เอง</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="vehicleUserType"
                  className="mt-0.5 accent-primary-500 w-4 h-4"
                  checked={formData.vehicleUserType === 'other'}
                  onChange={() => {
                    setField('vehicleUserType', 'other');
                    setField('vehicleUser', '');
                  }}
                />
                <span className="text-sm font-medium text-gray-700">บุคคลอื่น</span>
              </label>
            </div>
          </Field>

          <div className="flex gap-2 items-end">
            <div className="flex-grow">
              <Field label="ผู้ใช้รถ">
                {formData.vehicleUserType === 'other' ? (
                  <LookupField label="" value={formData.vehicleUser} placeholder="เลือกผู้ใช้รถ" onClick={() => setModalOpen?.('vehicleUser', true)} compact={true} />
                ) : (
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-gray-50 h-[38px]"
                    value={formData.vehicleUser}
                    readOnly
                  />
                )}
              </Field>
            </div>
            <button
              type="button"
              onClick={() => setShowUserModal(true)}
              className="bg-primary-50 hover:bg-primary-100 text-primary-600 hover:text-primary-700 text-xs font-semibold px-2 py-2 rounded-lg border border-primary-200 h-[38px] flex items-center justify-center transition-colors mb-0.5 shrink-0"
            >
              รายละเอียด
            </button>
          </div>

          {/* inline other user details form */}
          {formData.vehicleUserType === 'other' && (
            <div className="p-3 bg-primary-50/20 rounded-xl border border-primary-100/50 space-y-2 mt-2 animate-in slide-in-from-top-2 duration-200">
              <Field label="ชื่อ-นามสกุล ผู้ใช้รถ">
                <input
                  type="text"
                  className="w-full rounded-lg border border-gray-200 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[34px]"
                  value={formData.vehicleUser || ''}
                  onChange={(e) => setField('vehicleUser', e.target.value)}
                  placeholder="ระบุชื่อ-นามสกุลผู้ใช้รถ"
                />
              </Field>
              <Field label="เบอร์โทรศัพท์">
                <input
                  type="text"
                  className="w-full rounded-lg border border-gray-200 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[34px]"
                  value={formData.vehicleUserPhone || ''}
                  onChange={(e) => setField('vehicleUserPhone', e.target.value)}
                  placeholder="ระบุเบอร์โทรศัพท์"
                />
              </Field>
              <Field label="ความสัมพันธ์">
                <input
                  type="text"
                  className="w-full rounded-lg border border-gray-200 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[34px]"
                  value={formData.vehicleUserRelation || ''}
                  onChange={(e) => setField('vehicleUserRelation', e.target.value)}
                  placeholder="ระบุความสัมพันธ์"
                />
              </Field>
              <Field label="สถานที่ใช้งานรถ">
                <textarea
                  className="w-full rounded-lg border border-gray-200 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white min-h-[50px]"
                  value={formData.vehicleUserLocation || ''}
                  onChange={(e) => setField('vehicleUserLocation', e.target.value)}
                  placeholder="ระบุสถานที่ใช้งาน"
                />
              </Field>
            </div>
          )}
          <Field label="สภาพรถ (ใหม่/เก่า)">
            <div className="flex gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="carStatus" className="mt-0.5 accent-primary-500 w-4 h-4" checked={formData.carStatus === 'new' || !formData.carStatus} onChange={() => setField('carStatus', 'new')} />
                <span className="text-sm font-medium text-gray-700">ใหม่</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="carStatus" className="mt-0.5 accent-primary-500 w-4 h-4" checked={formData.carStatus === 'old'} onChange={() => setField('carStatus', 'old')} />
                <span className="text-sm font-medium text-gray-700">เก่า</span>
              </label>
            </div>
          </Field>
          <Field label="เกรด">
            <LookupField label="" value={formData.grade} placeholder="เลือกเกรด" onClick={() => setModalOpen?.('grade', true)} compact={true} />
          </Field>

          {/* รถเทิร์น */}
          <div className="border-t pt-4 mt-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">รถเทิร์น</span>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => {
                    const tradeIns = formData.tradeIns || [];
                    setField('tradeIns', [...tradeIns, { chassisNo: '', price: '' }]);
                  }}
                  className="flex items-center gap-1 text-xs text-primary-600 font-semibold hover:text-primary-700 bg-primary-50 px-2 py-1 rounded"
                >
                  <span>+</span> เพิ่ม
                </button>
              )}
            </div>

            {(!formData.tradeIns || formData.tradeIns.length === 0) ? (
              <div className="text-xs text-gray-400 text-center py-4 border border-dashed rounded bg-gray-50/50">
                ไม่มีรถเทิร์น
              </div>
            ) : (
              <div className="space-y-3">
                {formData.tradeIns.map((tradeIn: any, index: number) => (
                  <div key={index} className="p-3 border border-gray-100 rounded-lg bg-gray-50/30 relative">
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => setField('tradeIns', formData.tradeIns.filter((_: any, i: number) => i !== index))}
                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                    <div className="space-y-2 pt-1">
                      <Field label={`คันที่ ${index + 1} (เลขตัวถัง)`} required>
                        <LookupField
                          label=""
                          value={tradeIn.chassisNo || ''}
                          placeholder="เลือกรถเทิร์น"
                          onClick={() => {
                            setActiveTradeInIndex?.(index);
                            setModalOpen?.('tradeIn', true);
                          }}
                          compact={true}
                        />
                      </Field>
                      <Field label="ราคารับเทิร์น" required>
                        <UnitInput
                          type="text"
                          value={tradeIn.price || ''}
                          onChange={(e) => {
                            const newTradeIns = [...formData.tradeIns];
                            newTradeIns[index] = { ...newTradeIns[index], price: e.target.value };
                            setField('tradeIns', newTradeIns);
                          }}
                          unit="บาท"
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Middle: Financial Calculations */}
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

        {/* Right: Settings & Summary */}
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
      </div>
      {/* Details Popup Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-100 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-800">รายละเอียดผู้ใช้รถ</h3>
              <button type="button" onClick={() => setShowUserModal(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
            </div>
            <div className="space-y-4">
              <Field label="ชื่อ-นามสกุล ผู้ใช้รถ">
                <input
                  type="text"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
                  value={formData.vehicleUser || ''}
                  onChange={(e) => setField('vehicleUser', e.target.value)}
                  placeholder="ระบุชื่อ-นามสกุลผู้ใช้รถ"
                  readOnly={formData.vehicleUserType !== 'other'}
                />
              </Field>
              <Field label="เบอร์โทรศัพท์">
                <input type="text" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.vehicleUserPhone || ''} onChange={(e) => setField('vehicleUserPhone', e.target.value)} placeholder="ระบุเบอร์โทรศัพท์" />
              </Field>
              <Field label="ความสัมพันธ์">
                <input type="text" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.vehicleUserRelation || ''} onChange={(e) => setField('vehicleUserRelation', e.target.value)} placeholder="ระบุความสัมพันธ์กับลูกค้าหลัก" />
              </Field>
              <Field label="สถานที่ใช้งานรถ">
                <textarea className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white min-h-[80px]" value={formData.vehicleUserLocation || ''} onChange={(e) => setField('vehicleUserLocation', e.target.value)} placeholder="ระบุสถานที่/ที่อยู่ในการใช้งานรถ" />
              </Field>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                className="bg-primary-500 hover:bg-primary-600 text-white font-bold px-5 py-2.5 rounded-xl transition-all shadow-md shadow-primary-200"
              >
                ตกลง
              </button>
            </div>
          </div>
        </div>
      )}
    </fieldset>
  );
};
