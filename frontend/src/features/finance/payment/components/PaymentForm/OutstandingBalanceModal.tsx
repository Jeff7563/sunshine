import { TbClipboardList, TbX } from 'react-icons/tb'
import { SectionTitle } from '@/components'
import { BodyText } from '@/components/data-display/Typography'
import { formatMoney } from '../../constants'
import type { PaymentFormState } from '../../hooks/usePaymentForm'
import type { ContractOutstandingDetail } from '../../type'
import { CashDiscountModal } from './CashDiscountModal'
import { useState } from 'react'

interface OutstandingBalanceModalProps {
  formState: PaymentFormState
  open: boolean
  onClose: () => void
}

const fieldCls =
  'h-8 px-2 text-xs text-right tabular-nums border border-slate-200 rounded bg-slate-50 text-slate-800 outline-none read-only:cursor-default'

const FieldRow = ({
  label,
  value,
  suffix,
  highlight,
  wide,
}: {
  label: string
  value: string
  suffix?: string
  highlight?: boolean
  wide?: boolean
}) => (
  <div className="flex items-center gap-2">
    <span
      className={`shrink-0 text-xs ${highlight ? 'text-rose-600 font-semibold' : 'text-slate-600'} ${wide ? 'w-[148px]' : 'w-[132px]'}`}
    >
      {label}
    </span>
    <input
      type="text"
      readOnly
      value={value}
      aria-label={label}
      className={`${fieldCls} flex-1 min-w-0 ${highlight ? 'text-rose-600 font-semibold' : ''}`}
    />
    {suffix ? <span className="text-xs text-slate-500 shrink-0 w-8">{suffix}</span> : null}
  </div>
)

/** Popup รายละเอียดการค้างชำระ (Tools > ยอดค้าง) */
export const OutstandingBalanceModal = ({
  formState,
  open,
  onClose,
}: OutstandingBalanceModalProps) => {
  const { outstandingDetail } = formState
  const [isCashDiscountOpen, setIsCashDiscountOpen] = useState(false)

  if (!open) return null

  const detail = outstandingDetail
  const contractNo = detail?.contract_no || ''

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[720px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[min(90vh,680px)]">
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 bg-[#1a1a1a] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40 shrink-0">
              <TbClipboardList size={20} className="text-primary-500" />
            </div>
            <div className="min-w-0">
              <SectionTitle as="h3" className="text-base font-bold text-white tracking-tight truncate">
                รายละเอียดการค้างชำระ
              </SectionTitle>
              <BodyText className="text-[11px] text-slate-400 mt-0.5 truncate">
                {contractNo ? `สัญญา: ${contractNo}` : 'เลือกสัญญาในรายการชำระเพื่อแสดงข้อมูล'}
              </BodyText>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/10"
          >
            <TbX size={20} />
          </button>
        </div>

        <div className="h-[3px] bg-primary-500 shrink-0" />

        <div className="flex-1 overflow-auto p-5 sm:p-6 bg-slate-50/50">
          {!detail ? (
            <p className="text-center text-sm text-slate-400 py-12">
              ไม่พบข้อมูลค้างชำระ — กรุณาเพิ่มรายการชำระที่มีเลขที่สัญญาก่อน
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              <DetailColumnLeft detail={detail} />
              <DetailColumnRight detail={detail} />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 px-5 sm:px-6 py-3 border-t border-slate-100 bg-slate-50 shrink-0">
          <button
            type="button"
            disabled={!detail}
            onClick={() => setIsCashDiscountOpen(true)}
            className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            โชว์ส่วนลดตัดสด
          </button>
          <button
            type="button"
            disabled={!detail}
            className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            โชว์เบี้ยปรับ
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-2 bg-primary-100 text-primary-600 rounded-[18px] text-xs font-bold uppercase tracking-[0.15em] hover:bg-primary-200"
          >
            Close
          </button>
        </div>
      </div>
      
      <CashDiscountModal
        open={isCashDiscountOpen}
        onClose={() => setIsCashDiscountOpen(false)}
        detail={detail}
      />
    </div>
  )
}

const DetailColumnLeft = ({ detail }: { detail: ContractOutstandingDetail }) => (
  <>
    <FieldRow label="วันทำสัญญา" value={detail.contract_date} />
    <FieldRow label="เงินดาวน์" value={formatMoney(detail.down_payment)} />
    <FieldRow label="ชำระเงินแล้ว" value={formatMoney(detail.paid_amount)} />
    <FieldRow label="สถานะสัญญา" value={detail.contract_status} />
    <FieldRow
      label="ค้างค่างวด"
      value={formatMoney(detail.outstanding_installment_amount)}
      suffix="บาท"
    />
    <div className="flex items-center gap-2">
      <span className="w-[132px] shrink-0 text-xs text-slate-600">ค้างงวดที่</span>
      <input
        type="text"
        readOnly
        value={detail.outstanding_installment_from}
        aria-label="ค้างงวดที่"
        className={`${fieldCls} w-14`}
      />
      <span className="text-xs text-slate-500 shrink-0">ถึงงวดที่</span>
      <input
        type="text"
        readOnly
        value={detail.outstanding_installment_to}
        aria-label="ถึงงวดที่"
        className={`${fieldCls} w-14`}
      />
    </div>
    <FieldRow label="ค่างวดเดือนนี้" value={formatMoney(detail.this_month_installment)} />
    <FieldRow label="ยอดต้องชำระ" value={formatMoney(detail.total_due)} />
    <FieldRow label="เลขทะเบียน" value={detail.license_plate} />
  </>
)

const DetailColumnRight = ({ detail }: { detail: ContractOutstandingDetail }) => (
  <>
    <FieldRow label="ราคาขาย" value={formatMoney(detail.selling_price)} wide />
    <FieldRow label="ค้างดาวน์" value={formatMoney(detail.outstanding_down)} wide />
    <FieldRow label="ลูกหนี้คงเหลือ" value={formatMoney(detail.remaining_debt)} wide />
    <FieldRow
      label="ค้างงวด"
      value={detail.outstanding_installment_count}
      suffix="งวด"
      wide
    />
    <FieldRow label="ค้างเบี้ยปรับ" value={formatMoney(detail.outstanding_penalty)} wide />
    <FieldRow
      label="ค้างลูกหนี้อื่น"
      value={formatMoney(detail.other_outstanding_debt)}
      highlight
      wide
    />
    <FieldRow label="วันชำระล่าสุด" value={detail.last_payment_date} wide />
    <FieldRow label="ทะเบียนหมดอายุ" value={detail.license_expiry_date} wide />
  </>
)
