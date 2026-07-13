import { FormField as Field, InputField, LookupField } from '@/components/forms'
import DocDatePicker from '@/components/forms/DocDatePicker'
import type { PaymentFormState } from '../../view/controller'

export const TopSection = ({ formState }: { formState: PaymentFormState }) => {
  const { formData, setField, setModalOpen } = formState

  return (
    <fieldset className="p-6 pb-2 flex flex-col gap-4 shrink-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-12 space-y-4">
          <div className="grid grid-cols-12 gap-4 items-end">
            <Field label="รับชำระที่สาขา" className="col-span-12 md:col-span-4" required>
              <div className="flex gap-2">
                <div className="w-2/5">
                  <LookupField
                    label=""
                    value={formData.branch_code}
                    placeholder="รหัสสาขา"
                    onClick={() => setModalOpen('branch', true)}
                  />
                </div>
                <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                  {formData.branch_name || '—'}
                </div>
              </div>
            </Field>

            <Field label="รหัสลูกค้า" className="col-span-12 md:col-span-4" required>
              <div className="flex gap-2">
                <div className="w-2/5">
                  <LookupField
                    label=""
                    value={formData.customer_id}
                    placeholder="รหัสลูกค้า"
                    onClick={() => setModalOpen('customer', true)}
                  />
                </div>
                <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                  {formData.customer_name || '—'}
                </div>
              </div>
            </Field>

            <Field label="ชำระโดย" className="col-span-12 md:col-span-4" required>
              <div className="flex gap-2">
                <div className="w-2/5">
                  <LookupField
                    label=""
                    value={formData.payment_method_code}
                    placeholder="รหัส"
                    onClick={() => setModalOpen('paymentMethod', true)}
                  />
                </div>
                <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                  {formData.payment_method_name || '—'}
                </div>
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <Field label="ใบรับชั่วคราว" className="col-span-12 md:col-span-4">
              <InputField
                hideLabel
                value={formData.payment_ref_no}
                readOnly
                onChange={() => undefined}
              />
            </Field>

            <Field label="วันที่รับเงิน" className="col-span-12 md:col-span-4" required>
              <DocDatePicker
                value={formData.payment_date}
                onChange={(val) => setField('payment_date', val)}
              />
            </Field>

            <Field label="ผู้บันทึก" className="col-span-12 md:col-span-4">
              <InputField
                hideLabel
                value={formData.cashier_code}
                onChange={(e) => setField('cashier_code', e.target.value)}
                placeholder="รหัสผู้บันทึก"
              />
            </Field>
          </div>
        </div>
      </div>
    </fieldset>
  )
}
