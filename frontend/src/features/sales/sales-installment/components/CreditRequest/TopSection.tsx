import { FormField as Field, InputField, LookupField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
import { Button } from '@/components';

const STATUS_LEGEND = [
  { code: 'W', label: 'รอพิจารณา' },
  { code: 'P', label: 'อนุมัติสินเชื่อ ผ่าน' },
  { code: 'C', label: 'ทำสัญญาแล้ว' },
  { code: 'R', label: 'Reject' },
  { code: 'U', label: 'ยกเลิกใบคำขอสินเชื่อ' },
  { code: 'L', label: 'LOCK สินเชื่อ' },
];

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
              label={isRejected ? 'เลขที่ใบคำขอสินเชื่อ เดิม *** R:Reject' : 'เลขที่ใบคำขอสินเชื่อ เดิม'}
              className="col-span-12 md:col-span-6"
            >
              <LookupField
                label=""
                value={formData.previousCreditRequestNo}
                placeholder="ค้นหาใบคำขอเดิม"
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

        {/* Status legend */}
        <div className="lg:col-span-3">
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 h-full">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">สถานะใบคำขอ</p>
            <ul className="space-y-1.5">
              {STATUS_LEGEND.map((s) => (
                <li key={s.code} className="flex items-start gap-2 text-xs">
                  <span
                    className={`font-black shrink-0 w-4 ${s.code === 'R' ? 'text-red-600' : 'text-gray-700'}`}
                  >
                    {s.code}:
                  </span>
                  <span className={s.code === 'R' ? 'text-red-600' : 'text-gray-600'}>{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </fieldset>
  );
};
