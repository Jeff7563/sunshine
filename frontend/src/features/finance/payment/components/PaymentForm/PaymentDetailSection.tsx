import { FormField as Field, InputField, LookupField } from '@/components/forms'
import DatePicker from '@/components/forms/DatePicker'
import DocDatePicker from '@/components/forms/DocDatePicker'
import type { PaymentFormState } from '../../view/controller'

export const PaymentDetailSection = ({ formState }: { formState: PaymentFormState }) => {
  const { formData, setField, setModalOpen } = formState

  return (
    <div className="px-6 pb-4">
      <div className="grid grid-cols-12 gap-4">
        <Field label="เลขที่อ้างอิง" className="col-span-12 md:col-span-3">
          <InputField
            hideLabel
            value={formData.document_no}
            onChange={(e) => setField('document_no', e.target.value)}
            placeholder="เลขที่อ้างอิง"
          />
        </Field>

        <Field label="เลขที่เช็ค" className="col-span-12 md:col-span-3">
          <InputField
            hideLabel
            value={formData.cheque_no}
            onChange={(e) => setField('cheque_no', e.target.value)}
            placeholder="เลขที่เช็ค"
          />
        </Field>

        <Field label="ธนาคาร" className="col-span-12 md:col-span-3">
          <LookupField
            label=""
            value={formData.cheque_bank}
            placeholder="เลือกธนาคาร"
            onClick={() => setModalOpen('bank', true)}
          />
        </Field>

        <Field label="วันที่เช็ค" className="col-span-12 md:col-span-3">
          <DatePicker
            value={formData.cheque_date}
            onChange={(val) => setField('cheque_date', val)}
          />
        </Field>

        <Field label="สาขาธนาคาร" className="col-span-12 md:col-span-3">
          <InputField
            hideLabel
            value={formData.cheque_bank_branch}
            onChange={(e) => setField('cheque_bank_branch', e.target.value)}
            placeholder="สาขาธนาคาร"
          />
        </Field>

        <Field label="จำนวนเงิน" className="col-span-12 md:col-span-3">
          <InputField
            hideLabel
            type="number"
            value={String(formData.amount_paid || formState.grandNet || 0)}
            onChange={(e) => setField('amount_paid', Number(e.target.value))}
          />
        </Field>

        <Field label="เลขที่ใบเสร็จ" className="col-span-12 md:col-span-3">
          <InputField
            hideLabel
            value={formData.receipt_no}
            onChange={(e) => setField('receipt_no', e.target.value)}
            placeholder="เลขที่ใบเสร็จ"
          />
        </Field>

        <Field label="วันที่" className="col-span-12 md:col-span-3">
          <DocDatePicker
            value={formData.receipt_date}
            onChange={(val) => setField('receipt_date', val)}
          />
        </Field>

        <Field label="ภาษีหัก ณ ที่จ่าย" className="col-span-12 md:col-span-3">
          <InputField
            hideLabel
            type="number"
            value={String(formData.withholding_tax || formState.totalWithholdingTax || 0)}
            onChange={(e) => setField('withholding_tax', Number(e.target.value))}
          />
        </Field>

        {formData.payment_method === 'transfer' && (
          <Field label="เลขอ้างอิงการโอน" className="col-span-12 md:col-span-6">
            <InputField
              hideLabel
              value={formData.transfer_ref}
              onChange={(e) => setField('transfer_ref', e.target.value)}
              placeholder="TXN-XXXXXXXXXX"
            />
          </Field>
        )}

        {formData.payment_method === 'credit_card' && (
          <Field label="เลขอ้างอิงบัตร" className="col-span-12 md:col-span-6">
            <InputField
              hideLabel
              value={formData.card_ref}
              onChange={(e) => setField('card_ref', e.target.value)}
              placeholder="CARD-XXXX-XXXX"
            />
          </Field>
        )}

        <Field label="หมายเหตุ" className="col-span-12">
          <textarea
            value={formData.remark}
            onChange={(e) => setField('remark', e.target.value)}
            rows={2}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 resize-none"
            placeholder="หมายเหตุเพิ่มเติม"
          />
        </Field>
      </div>
    </div>
  )
}
