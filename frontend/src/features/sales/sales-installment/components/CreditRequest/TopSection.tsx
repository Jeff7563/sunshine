import { FormField as Field, InputField, LookupField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
import { Button } from '@/components';
import { STATUS_LEGEND } from '../CreditApprovalTabs/constants';

export const TopSection = ({
  formState,
  setModalOpen,
  readOnly,
  isHirePurchase,
  isFinance,
  onNewCustomer,
}: any) => {
  const { formData, setField, setShowCustomerLookup } = formState;

  const isRejected = formData.approvalStatus === 'R';

  return (
    <fieldset
      disabled={readOnly}
      className={`p-6 pb-2 flex flex-col gap-4 shrink-0 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main fields */}
        <div className="lg:col-span-9 space-y-4">
          <div className="grid grid-cols-12 gap-4 items-end">
            <Field label="สาขาที่ขอสินเชื่อ" className="col-span-12 md:col-span-4" required>
              <LookupField
                label=""
                value={formData.branchName || formData.branch}
                placeholder="เลือกสาขา"
                onClick={() => setModalOpen?.('branch', true)}
              />
            </Field>

            <Field label="รหัสลูกค้า" className="col-span-12 md:col-span-4" required>
              <div className="flex gap-2">
                <div className="w-2/5">
                  <LookupField
                    label=""
                    value={formData.customerCode || formData.customerId}
                    placeholder="รหัสลูกค้า"
                    onClick={() => setShowCustomerLookup?.(true)}
                  />
                </div>
                <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                  {formData.customerName || formData.firstName
                    ? `${formData.customerName || `${formData.firstName || ''} ${formData.lastName || ''}`.trim()}`
                    : '—'}
                </div>
              </div>
            </Field>

            <div className="col-span-12 md:col-span-4 flex items-end">
              <Button variant="primary" size="sm" className="w-full h-[42px]" onClick={onNewCustomer}>
                บันทึกลูกค้าใหม่
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <Field label="รหัสพนักงานขาย" className="col-span-12 md:col-span-4" required>
              <div className="flex gap-2">
                <div className="w-2/5">
                  <LookupField
                    label=""
                    value={formData.salespersonId}
                    placeholder="รหัสพนักงาน"
                    onClick={() => setModalOpen?.('salesperson', true)}
                  />
                </div>
                <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                  {formData.salespersonName || formData.salesperson || '—'}
                </div>
              </div>
            </Field>

            <Field label="วันที่ขอสินเชื่อ" className="col-span-12 md:col-span-4" required>
              <DatePicker
                value={formData.requestDate}
                onChange={(val) => setField('requestDate', val)}
              />
            </Field>

            <Field label="เลขที่ใบคำขอสินเชื่อ" className="col-span-12 md:col-span-4">
              <InputField
                hideLabel
                value={formData.creditRequestNo || ''}
                onChange={(e) => setField('creditRequestNo', e.target.value)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <Field
              label={
                <div className="flex items-center gap-1.5">
                  <span>เลขที่ใบคำขอสินเชื่อ เดิม</span>
                  <span className="text-red-500 font-bold text-xs">* ***R: Reject</span>
                </div>
              }
              className="col-span-12 md:col-span-6"
            >
              <LookupField
                label=""
                value={formData.previousCreditRequestNo}
                placeholder={isRejected ? "ค้นหาใบคำขอเดิม" : "กรอกได้เฉพาะสถานะ R: Reject เท่านั้น"}
                disabled={!isRejected}
                onClick={() => setModalOpen?.('previousCreditRequest', true)}
              />
            </Field>

            {(isHirePurchase || isFinance) && (
              <Field label="บริษัท" className="col-span-12 md:col-span-3" required>
                <LookupField
                  label=""
                  value={formData.company}
                  placeholder="เลือกบริษัท"
                  onClick={() => setModalOpen?.('company', true)}
                />
              </Field>
            )}

            {isFinance && (
              <Field label="บริษัทไฟแนนซ์" className="col-span-12 md:col-span-3" required>
                <LookupField
                  label=""
                  value={formData.financeCompany}
                  placeholder="เลือกไฟแนนซ์"
                  onClick={() => setModalOpen?.('financeCompany', true)}
                />
              </Field>
            )}
          </div>
        </div>

        {/* Status options — match credit-approval panel styling */}
        <div className="lg:col-span-3">
          <fieldset className="rounded-lg border border-slate-200 p-3 sm:p-4 h-full">
            <legend className="px-2 text-xs font-semibold text-slate-600">สถานะใบคำขอ</legend>
            <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1">
              {STATUS_LEGEND.map((s) => (
                <label
                  key={s.code}
                  className={`flex items-start gap-2 cursor-pointer text-xs hover:opacity-90 ${s.colorClass}`}
                >
                  <input
                    type="radio"
                    name="approvalStatus"
                    className="mt-0.5 accent-primary-500"
                    checked={formData.approvalStatus === s.code}
                    onChange={() => {
                      setField('approvalStatus', s.code);
                      if (s.code !== 'R') {
                        setField('previousCreditRequestNo', '');
                      }
                    }}
                  />
                  <span className="leading-snug">
                    <span className="font-semibold">{s.code}:</span> {s.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
    </fieldset>
  );
};
