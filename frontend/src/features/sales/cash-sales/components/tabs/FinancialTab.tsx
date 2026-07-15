import { useEffect, type ChangeEvent } from 'react';
import { TbUser } from 'react-icons/tb';
import { SectionTitle, Button } from '@/components';
import { FormField as Field, InputField, LookupField } from '@/components/forms';

const selectCls =
  'w-full h-10 px-3 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm';

interface FinancialTabProps {
  formState: {
    formData: Record<string, unknown>;
    setField: (key: string, value: unknown) => void;
  };
  readOnly?: boolean;
  setModalOpen?: (field: string, open: boolean) => void;
  onCustomerLookup: () => void;
  onCustomerDetail: () => void;
  onNewCustomer: () => void;
  customerOptions?: { value: string; label: string }[];
  reservationOptions?: { value: string; label: string }[];
  approverOptions?: { value: string; label: string }[];
  tradeInOptions?: { value: string; label: string }[];
}

export const FinancialTab = ({
  formState,
  readOnly,
  setModalOpen,
  onCustomerLookup,
  onCustomerDetail,
  onNewCustomer,
  customerOptions,
  reservationOptions,
  approverOptions,
  tradeInOptions,
}: FinancialTabProps) => {
  const { formData, setField } = formState;

  const customerCode = String(formData.customerCode || formData.customerId || '');
  const customerName =
    String(formData.customerName || '') ||
    [formData.prefix, formData.firstName, formData.lastName].filter(Boolean).join(' ').trim();

  useEffect(() => {
    if (readOnly) return;

    const beforeTax = Number(formData.cashPriceBeforeTax) || 0;
    const vat = beforeTax * 0.07;
    const total = beforeTax + vat;
    const vatStr = vat.toFixed(2);
    const totalStr = total.toFixed(2);

    if (String(formData.cashPriceTax ?? '') !== vatStr) {
      setField('cashPriceTax', vatStr);
    }
    if (String(formData.cashPriceTotal ?? '') !== totalStr) {
      setField('cashPriceTotal', totalStr);
    }

    const discount = Number(formData.discountAmount) || 0;
    const bookingAmount = Number(formData.bookingAmount) || 0;
    const remaining = Math.max(0, total - bookingAmount);
    const remainingStr = remaining.toFixed(2);

    if (String(formData.remainingAmount ?? '') !== remainingStr) {
      setField('remainingAmount', remainingStr);
    }

    const actFee = formData.actPaymentType === 'self' ? Number(formData.actFee) || 0 : 0;
    const insuranceFee =
      formData.insurancePaymentType === 'self' ? Number(formData.insuranceFee) || 0 : 0;
    const net = Math.max(0, remaining - discount + actFee + insuranceFee);
    const netStr = net.toFixed(2);

    if (String(formData.netPayable ?? '') !== netStr) {
      setField('netPayable', netStr);
    }
  }, [
    formData.cashPriceBeforeTax,
    formData.bookingAmount,
    formData.discountAmount,
    formData.actPaymentType,
    formData.actFee,
    formData.insurancePaymentType,
    formData.insuranceFee,
    readOnly,
    setField,
  ]);

  const isApproved = formData.approvalStatus === 'approved';

  return (
    <div className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90' : ''}`}>
      {isApproved && (
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <span className="font-bold">อนุมัติแล้ว</span>
          {formData.cashRequestNo ? (
            <span className="text-xs">เลขที่คำขอ: {String(formData.cashRequestNo)}</span>
          ) : null}
          {formData.discountApprovalNo ? (
            <span className="text-xs">เลขที่อนุมัติส่วนลด: {String(formData.discountApprovalNo)}</span>
          ) : null}
        </div>
      )}

      {/* ผู้เช่าซื้อ */}
      <fieldset disabled={readOnly} className="space-y-4 pt-2">
        <SectionTitle
          as="h3"
          className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2"
        >
          <TbUser className="text-primary-500" size={18} />
          รายละเอียดผู้เช่าซื้อ
        </SectionTitle>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <Field label="รหัสลูกค้า" className="lg:col-span-3" required>
            <LookupField
              hideLabel
              placeholder="พิมพ์ค้นหารหัสลูกค้า..."
              value={customerCode}
              onChange={(val: string | number) => setField('customerCode', String(val))}
              options={customerOptions || []}
              onClick={onCustomerLookup}
            />
          </Field>

          <Field
            label="ชื่อ-นามสกุล"
            className="lg:col-span-5"
            labelRight={
              !readOnly ? (
                <button
                  type="button"
                  onClick={onCustomerDetail}
                  disabled={!customerCode && !customerName}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  รายละเอียด
                </button>
              ) : undefined
            }
          >
            <div className="flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
              {customerName || '—'}
            </div>
          </Field>

          {!readOnly && (
            <div className="lg:col-span-4 flex items-end">
              <Button variant="primary" size="sm" className="w-full h-[42px]" onClick={onNewCustomer}>
                บันทึกลูกค้าใหม่
              </Button>
            </div>
          )}
        </div>
      </fieldset>

      {/* ราคาขายสด */}
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2">
          ราคาขายสด
        </SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label="ราคาสดหน้าร้าน">
            <InputField
              type="text"
              hideLabel
              placeholder="0.00"
              value={String(formData.storeCashPrice ?? '')}
              onChange={(e) => setField('storeCashPrice', e.target.value)}
              suffix="บาท"
            />
          </Field>
          <Field label="ราคาก่อนภาษี" required>
            <InputField
              type="text"
              hideLabel
              placeholder="0.00"
              value={String(formData.cashPriceBeforeTax ?? '')}
              onChange={(e) => setField('cashPriceBeforeTax', e.target.value)}
              suffix="บาท"
            />
          </Field>
          <Field label="ภาษี (VAT)">
            <InputField
              type="text"
              hideLabel
              placeholder="0.00"
              value={String(formData.cashPriceTax ?? '')}
              onChange={(e) => setField('cashPriceTax', e.target.value)}
              suffix="บาท"
            />
          </Field>
          <Field label="ราคารวมภาษี">
            <InputField
              type="text"
              hideLabel
              placeholder="0.00"
              value={String(formData.cashPriceTotal ?? '')}
              readOnly
              className="bg-gray-50 font-normal"
              suffix="บาท"
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="เลขที่จอง">
            <LookupField
              hideLabel
              placeholder="พิมพ์ค้นหาเลขที่จอง..."
              value={String(formData.reservationNo ?? '')}
              onChange={(val: string | number) => setField('reservationNo', String(val))}
              options={reservationOptions || []}
              onClick={() => setModalOpen?.('reservationNo', true)}
            />
          </Field>
          <Field label="จำนวนเงินจอง">
            <InputField
              type="text"
              hideLabel
              placeholder="0.00"
              value={String(formData.bookingAmount ?? '')}
              onChange={(e) => setField('bookingAmount', e.target.value)}
              suffix="บาท"
            />
          </Field>
          <Field label="จำนวนเงินที่เหลือ">
            <InputField
              type="text"
              hideLabel
              placeholder="0.00"
              value={String(formData.remainingAmount ?? '')}
              readOnly
              className="bg-amber-50 text-amber-800 font-normal"
              suffix="บาท"
            />
          </Field>
        </div>
      </fieldset>

      {/* ส่วนลด */}
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
          <SectionTitle as="h3" className="text-base font-bold text-slate-800">
            ส่วนลด
          </SectionTitle>
          <span className="text-xs text-rose-500 font-medium bg-rose-50 px-2 py-1 rounded-md">
            ถ้ามีส่วนลด ต้องอนุมัติก่อน
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="ส่วนลด">
            <LookupField
              hideLabel
              placeholder="0.00"
              value={String(formData.discountAmount ?? '')}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setField('discountAmount', e.target.value)
              }
              onClick={() => setModalOpen?.('discountAmount', true)}
              readOnly={false}
            />
          </Field>
          <Field label="เลขที่อนุมัติ">
            <InputField
              type="text"
              hideLabel
              placeholder="กรอกเลขที่อนุมัติ"
              value={String(formData.discountApprovalNo ?? '')}
              onChange={(e) => setField('discountApprovalNo', e.target.value)}
            />
          </Field>
          <Field label="ผู้อนุมัติสาขากรอก">
            <LookupField
              hideLabel
              placeholder="พิมพ์ค้นหาผู้อนุมัติ..."
              value={String(formData.approverName ?? '')}
              onChange={(val: string | number) => setField('approverName', String(val))}
              options={approverOptions || []}
              onClick={() => setModalOpen?.('approverName', true)}
            />
          </Field>
        </div>
      </fieldset>

      {/* จอง / เทิร์นรถ */}
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2">
          รถเทิร์น
        </SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="รถเทิร์น เลขทะเบียน (ที่ยังไม่ได้ใช้)">
            <LookupField
              hideLabel
              placeholder="พิมพ์ค้นหาเลขทะเบียนรถเทิร์น..."
              value={String(formData.tradeInCarNo ?? '')}
              onChange={(val: string | number) => setField('tradeInCarNo', String(val))}
              options={tradeInOptions || []}
              onClick={() => setModalOpen?.('tradeInCarNo', true)}
            />
          </Field>
        </div>
      </fieldset>

      {/* ทะเบียน + พ.ร.บ. / ประกัน */}
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2">
          ทะเบียน + พ.ร.บ. และ ประกันภัย
        </SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="ทะเบียน + พ.ร.บ. (ฟรี/จ่ายเอง)">
            <select
              className={selectCls}
              value={String(formData.actPaymentType ?? '')}
              onChange={(e) => setField('actPaymentType', e.target.value)}
            >
              <option value="">เลือกรูปแบบ</option>
              <option value="free">ฟรี</option>
              <option value="self">จ่ายเอง</option>
            </select>
          </Field>
          {formData.actPaymentType === 'self' && (
            <Field label="จำนวนเงิน (ทะเบียน + พ.ร.บ.)">
              <InputField
                type="text"
                hideLabel
                placeholder="0.00"
                value={String(formData.actFee ?? '')}
                onChange={(e) => setField('actFee', e.target.value)}
              />
            </Field>
          )}

          <Field label="ประกันภัยรถหาย (ฟรี/จ่ายเอง)">
            <select
              className={selectCls}
              value={String(formData.insurancePaymentType ?? '')}
              onChange={(e) => setField('insurancePaymentType', e.target.value)}
            >
              <option value="">เลือกรูปแบบ</option>
              <option value="free">ฟรี</option>
              <option value="self">จ่ายเอง</option>
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="จำนวนปีที่เอาประกัน">
              <select
                className={selectCls}
                value={String(formData.insuranceYears ?? 1)}
                onChange={(e) => setField('insuranceYears', e.target.value)}
              >
                {[1, 2, 3, 4, 5].map((y) => (
                  <option key={y} value={y}>
                    {y} ปี
                  </option>
                ))}
              </select>
            </Field>
            {formData.insurancePaymentType === 'self' && (
              <Field label="จำนวนเงิน (ประกันรถหาย)">
                <InputField
                  type="text"
                  hideLabel
                  placeholder="0.00"
                  value={String(formData.insuranceFee ?? '')}
                  onChange={(e) => setField('insuranceFee', e.target.value)}
                />
              </Field>
            )}
          </div>
        </div>
      </fieldset>

      {/* สรุปยอด */}
      <fieldset disabled={readOnly} className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2">
          สรุปยอดชำระ
        </SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="ยอดสุทธิที่ต้องชำระ">
            <InputField
              type="text"
              hideLabel
              placeholder="0.00"
              value={String(formData.netPayable ?? '')}
              onChange={(e) => setField('netPayable', e.target.value)}
              className="bg-blue-50 text-blue-700 font-normal"
              suffix="บาท"
            />
          </Field>
        </div>
      </fieldset>
    </div>
  );
};
