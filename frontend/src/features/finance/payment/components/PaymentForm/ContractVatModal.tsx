import { useEffect, useState } from 'react'
import { TbArrowsMaximize, TbArrowsMinimize, TbPercentage, TbX } from 'react-icons/tb'
import { SectionTitle } from '@/components'
import { BodyText } from '@/components/data-display/Typography'
import { formatMoney } from '../../constants'
import type { PaymentFormState } from '../../hooks/usePaymentForm'
import type { ContractVatScheduleItem } from '../../type'

interface ContractVatModalProps {
  formState: PaymentFormState
  open: boolean
  onClose: () => void
}

const TH =
  'px-3 py-2 text-xs font-semibold text-gray-600 bg-gray-50 border-b border-r border-gray-200 last:border-r-0 whitespace-nowrap'
const TD = 'px-3 py-2 text-xs text-gray-700 border-r border-gray-100 last:border-r-0 whitespace-nowrap'

/** Popup แก้ไขอัตราภาษีในตารางสัญญา (Tools > VAT) */
export const ContractVatModal = ({ formState, open, onClose }: ContractVatModalProps) => {
  const { formData, vatSchedule, updateVatScheduleItem } = formState
  const [expanded, setExpanded] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    if (!open) {
      setExpanded(false)
      setSelectedId(null)
    }
  }, [open])

  const contractNo = formData.payment_lines[0]?.contract_no || ''

  const handleClose = () => {
    setExpanded(false)
    onClose()
  }

  if (!open) return null

  return (
    <div
      className={
        expanded
          ? 'fixed inset-0 z-[110] p-2 sm:p-3'
          : 'fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6'
      }
    >
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={handleClose} />
      <div
        className={`relative flex flex-col bg-white shadow-2xl overflow-hidden ${
          expanded
            ? 'h-full w-full rounded-xl'
            : 'w-[min(92vw,960px)] max-h-[min(680px,82vh)] rounded-2xl'
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 bg-[#1a1a1a] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40 shrink-0">
              <TbPercentage size={20} className="text-primary-500" />
            </div>
            <div className="min-w-0">
              <SectionTitle as="h3" className="text-base font-bold text-white tracking-tight truncate">
                แก้ไขอัตราภาษีในตารางสัญญา
              </SectionTitle>
              <BodyText className="text-[11px] text-slate-400 mt-0.5 truncate">
                {contractNo ? `สัญญา: ${contractNo}` : 'เลือกสัญญาในรายการชำระเพื่อแสดงตาราง'}
                {vatSchedule.length ? ` · ${vatSchedule.length} งวด` : ''}
              </BodyText>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? 'ย่อหน้าต่าง' : 'ขยายเต็มจอ'}
              title={expanded ? 'ย่อหน้าต่าง' : 'ขยายเต็มจอ'}
              className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/10"
            >
              {expanded ? <TbArrowsMinimize size={18} /> : <TbArrowsMaximize size={18} />}
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="ปิด"
              className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/10"
            >
              <TbX size={20} />
            </button>
          </div>
        </div>

        <div className="h-[3px] bg-primary-500 shrink-0" />

        <div className="flex-1 min-h-0 overflow-auto bg-white">
          <table className="min-w-[720px] w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr>
                <th className={`${TH} text-center w-16`}>งวดที่</th>
                <th className={`${TH} text-center`}>วันดีล</th>
                <th className={`${TH} text-right`}>ค่างวดรวม</th>
                <th className={`${TH} text-center w-20`}>% VAT</th>
                <th className={`${TH} text-right`}>มูลค่างวดนี้</th>
                <th className={`${TH} text-right`}>ภาษีงวดนี้</th>
                <th className={`${TH} text-right`}>ชำระแล้ว</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vatSchedule.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-gray-400">
                    ไม่พบตารางอัตราภาษีสำหรับสัญญานี้
                  </td>
                </tr>
              ) : (
                vatSchedule.map((row) => (
                  <VatScheduleRow
                    key={row.id}
                    row={row}
                    selected={selectedId === row.id}
                    onSelect={() => setSelectedId(row.id)}
                    onUpdate={updateVatScheduleItem}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3 border-t border-slate-100 bg-slate-50 shrink-0">
          <BodyText className="text-[11px] text-slate-400">
            แก้ไข % VAT และยอดชำระแล้วได้โดยตรงในตาราง
          </BodyText>
          <button
            type="button"
            onClick={handleClose}
            className="px-8 py-2 bg-primary-100 text-primary-600 rounded-[18px] text-xs font-bold uppercase tracking-[0.15em] hover:bg-primary-200 active:scale-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

const VatScheduleRow = ({
  row,
  selected,
  onSelect,
  onUpdate,
}: {
  row: ContractVatScheduleItem
  selected: boolean
  onSelect: () => void
  onUpdate: PaymentFormState['updateVatScheduleItem']
}) => (
  <tr
    className={`cursor-pointer ${selected ? 'bg-blue-100' : 'even:bg-slate-50/60 hover:bg-primary-50/40'}`}
    onClick={onSelect}
  >
    <td className={`${TD} text-center font-semibold`}>{row.installment_no}</td>
    <td className={`${TD} text-center`}>{row.due_date}</td>
    <td className={`${TD} text-right tabular-nums font-medium`}>{formatMoney(row.total_amount)}</td>
    <td className={`${TD} text-center p-0`}>
      <input
        type="number"
        min={0}
        max={100}
        step={0.01}
        value={row.vat_percent}
        aria-label={`อัตรา VAT งวดที่ ${row.installment_no}`}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const vatPercent = Number(e.target.value)
          if (Number.isFinite(vatPercent)) {
            onUpdate(row.id, { vat_percent: vatPercent })
          }
        }}
        className="w-full h-full min-h-[32px] px-2 py-1.5 text-xs text-center tabular-nums bg-amber-50 border-0 outline-none focus:ring-1 focus:ring-amber-300"
      />
    </td>
    <td className={`${TD} text-right text-blue-600 tabular-nums font-medium`}>
      {formatMoney(row.base_amount)}
    </td>
    <td className={`${TD} text-right text-rose-600 tabular-nums font-medium`}>
      {formatMoney(row.vat_amount)}
    </td>
    <td className={`${TD} text-right p-0`}>
      <input
        type="number"
        min={0}
        step={0.01}
        value={row.paid_amount || ''}
        placeholder="0.00"
        aria-label={`ชำระแล้ว งวดที่ ${row.installment_no}`}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const paidAmount = e.target.value === '' ? 0 : Number(e.target.value)
          if (Number.isFinite(paidAmount)) {
            onUpdate(row.id, { paid_amount: paidAmount })
          }
        }}
        className="w-full h-full min-h-[32px] px-2 py-1.5 text-xs text-right tabular-nums bg-white border-0 outline-none focus:ring-1 focus:ring-primary-300"
      />
    </td>
  </tr>
)
