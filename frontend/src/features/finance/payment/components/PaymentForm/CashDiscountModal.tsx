import { TbClipboardList, TbX } from 'react-icons/tb'
import { SectionTitle } from '@/components'
import { BodyText } from '@/components/data-display/Typography'
import { formatMoney } from '../../constants'
import type { ContractOutstandingDetail } from '../../type'
import { useState } from 'react'

interface CashDiscountModalProps {
  open: boolean
  onClose: () => void
  detail: ContractOutstandingDetail | null
}

const fieldCls =
  'h-8 px-2 text-xs text-right tabular-nums border border-slate-200 rounded bg-slate-50 text-slate-800 outline-none read-only:cursor-default'

const FieldRow = ({
  label,
  value,
  readOnly = true,
  onChange,
  highlight,
  wide,
}: {
  label: string
  value: string | number
  readOnly?: boolean
  onChange?: (val: string) => void
  highlight?: boolean
  wide?: boolean
}) => (
  <div className="flex items-center gap-2">
    <span
      className={`shrink-0 text-xs ${highlight ? 'text-rose-600 font-semibold' : 'text-slate-600'} ${wide ? 'w-[160px]' : 'w-[132px]'}`}
    >
      {label}
    </span>
    <input
      type="text"
      readOnly={readOnly}
      value={value}
      onChange={e => onChange?.(e.target.value)}
      aria-label={label}
      className={`${fieldCls} flex-1 min-w-0 ${highlight ? 'text-rose-600 font-semibold bg-rose-50 border-rose-200' : ''} ${!readOnly ? 'bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500' : ''}`}
    />
  </div>
)

export const CashDiscountModal = ({ open, onClose, detail }: CashDiscountModalProps) => {
  const [customPenalty, setCustomPenalty] = useState('')

  if (!open || !detail) return null

  // Mock data for new fields
  const remainingInstallmentAmount = detail.outstanding_installment_amount || 0
  const cashDiscount = 0
  const operationFee = 0
  const penaltyAmount = Number(customPenalty) || 0
  
  const amountToPay = remainingInstallmentAmount - cashDiscount
  const totalCashPayment = amountToPay + penaltyAmount + operationFee

  const remainingInterest = 0
  const halfRemainingProfit = 0

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[720px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[min(90vh,680px)]">
        
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 bg-[#1a1a1a] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40 shrink-0">
              <TbClipboardList size={20} className="text-primary-500" />
            </div>
            <div className="min-w-0">
              <SectionTitle as="h3" className="text-base font-bold text-white tracking-tight truncate">
                แสดงยอดเบี้ยปรับและยอดชำระ
              </SectionTitle>
              <BodyText className="text-[11px] text-slate-400 mt-0.5 truncate">
                สัญญา: {detail.contract_no}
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

        {/* Content */}
        <div className="flex-1 overflow-auto p-5 sm:p-6 bg-slate-50/50">
          <div className="space-y-6">
            
            {/* Section: ส่วนลดตัดสด */}
            <div>
              <h4 className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-200 pb-2">
                ส่วนลดตัดสด
              </h4>
              <div className="grid grid-cols-1 gap-y-2.5 max-w-xl mx-auto">
                <FieldRow label="ค่างวดคงเหลือ" value={formatMoney(remainingInstallmentAmount)} wide />
                <FieldRow label="ส่วนลดตัดสด" value={formatMoney(cashDiscount)} wide />
                
                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-xs text-slate-600 w-[160px]">
                    ต้องชำระค่างวด
                  </span>
                  <input
                    type="text"
                    readOnly
                    value={formatMoney(amountToPay)}
                    className={`${fieldCls} w-[100px] text-rose-600 font-semibold bg-rose-50 border-rose-200`}
                  />
                  <span className="text-xs text-slate-500 shrink-0 font-bold px-1">+</span>
                  <span className="shrink-0 text-xs text-slate-600">
                    เบี้ยปรับค้างชำระ (กรอกเอง)
                  </span>
                  <input
                    type="number"
                    value={customPenalty}
                    onChange={e => setCustomPenalty(e.target.value)}
                    className={`${fieldCls} flex-1 min-w-0 bg-white focus:border-primary-500`}
                  />
                </div>

                <FieldRow label="ค่าดำเนินการ" value={formatMoney(operationFee)} wide />
                
                <div className="pt-2 mt-2 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 text-sm font-bold text-slate-800 w-[160px]">
                      รวมยอดตัดสด
                    </span>
                    <input
                      type="text"
                      readOnly
                      value={formatMoney(totalCashPayment)}
                      className="h-10 px-3 text-sm font-bold text-right tabular-nums border-2 border-primary-200 rounded-lg bg-primary-50 text-primary-700 outline-none flex-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section: คำเตือน */}
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-bold text-rose-600 mb-4 text-center">
                ⚠️ ส่วนลดที่ให้ลูกค้าต้องไม่ต่ำกว่า 50 % ของดอกผลคงเหลือ
              </h3>
              <div className="grid grid-cols-1 gap-y-2.5 max-w-sm mx-auto">
                <FieldRow label="ดอกผลคงเหลือ" value={formatMoney(remainingInterest)} wide />
                <FieldRow label="50% ของกำไรคงเหลือ" value={formatMoney(halfRemainingProfit)} wide />
              </div>
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3 border-t border-slate-100 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-100"
            >
              พิมพ์บัญชี
            </button>
            <button
              type="button"
              className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-100"
            >
              พิมพ์ลูกค้า
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-2 bg-primary-100 text-primary-600 rounded-[18px] text-xs font-bold uppercase tracking-[0.15em] hover:bg-primary-200"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  )
}
