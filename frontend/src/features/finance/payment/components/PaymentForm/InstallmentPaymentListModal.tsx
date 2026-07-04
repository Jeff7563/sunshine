import { useEffect, useMemo, useState } from 'react'
import { TbArrowsMaximize, TbArrowsMinimize, TbCash, TbX } from 'react-icons/tb'
import { SectionTitle } from '@/components'
import { BodyText } from '@/components/data-display/Typography'
import { formatMoney, getInstallmentPaymentList } from '../../constants'
import type { PaymentFormState } from '../../hooks/usePaymentForm'
import type { InstallmentPaymentListItem } from '../../type'

interface InstallmentPaymentListModalProps {
  formState: PaymentFormState
  open: boolean
  onClose: () => void
}

const TH =
  'px-3 py-2 text-xs font-semibold text-gray-600 bg-gray-50 border-b border-r border-gray-200 last:border-r-0 whitespace-nowrap'
const TD = 'px-3 py-2 text-xs text-gray-700 border-r border-gray-100 last:border-r-0 whitespace-nowrap'

/** Popup List การชำระค่างวดตามใบรับชั่วคราว */
export const InstallmentPaymentListModal = ({
  formState,
  open,
  onClose,
}: InstallmentPaymentListModalProps) => {
  const { formData } = formState
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!open) setExpanded(false)
  }, [open])

  const contractNo = formData.payment_lines[0]?.contract_no || ''
  const rows = useMemo(
    () => getInstallmentPaymentList(formData.payment_ref_no, contractNo || undefined),
    [formData.payment_ref_no, contractNo],
  )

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
        className={`relative flex flex-col bg-white shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ${
          expanded
            ? 'h-full w-full rounded-xl'
            : 'w-[min(92vw,1280px)] max-h-[min(680px,82vh)] rounded-2xl'
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 bg-[#1a1a1a] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40 shrink-0">
              <TbCash size={20} className="text-primary-500" />
            </div>
            <div className="min-w-0">
              <SectionTitle as="h3" className="text-base font-bold text-white tracking-tight truncate">
                List การชำระค่างวดตามใบรับชั่วคราว
              </SectionTitle>
              <BodyText className="text-[11px] text-slate-400 mt-0.5 truncate">
                {formData.payment_ref_no
                  ? `ใบรับชั่วคราว: ${formData.payment_ref_no}`
                  : 'เลือกใบรับชั่วคราวเพื่อแสดงรายการ'}
                {contractNo ? ` · สัญญา: ${contractNo}` : ''}
                {rows.length ? ` · ${rows.length} รายการ` : ''}
              </BodyText>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? 'ย่อหน้าต่าง' : 'ขยายเต็มจอ'}
              title={expanded ? 'ย่อหน้าต่าง' : 'ขยายเต็มจอ'}
              className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
            >
              {expanded ? <TbArrowsMinimize size={18} /> : <TbArrowsMaximize size={18} />}
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="ปิด"
              className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
            >
              <TbX size={20} />
            </button>
          </div>
        </div>

        <div className="h-[3px] bg-primary-500 shrink-0" />

        <div className="flex-1 min-h-0 overflow-auto bg-white">
          <table className="min-w-[1600px] w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr>
                <th className={`${TH} text-left`}>เลขที่สัญญา</th>
                <th className={`${TH} text-center`}>สาขา</th>
                <th className={`${TH} text-left`}>ใบรับชั่วคราว</th>
                <th className={`${TH} text-center`}>วันที่</th>
                <th className={`${TH} text-right`}>จำนวนเงิน</th>
                <th className={`${TH} text-right`}>ส่วนลด</th>
                <th className={`${TH} text-right`}>ชำระเบี้ยปรับ</th>
                <th className={`${TH} text-right`}>ส่วนลดเบี้ยปรับ</th>
                <th className={`${TH} text-right`}>รับสุทธิ</th>
                <th className={`${TH} text-center`}>ประเภทการชำระ</th>
                <th className={`${TH} text-left`}>เลขที่เช็ค</th>
                <th className={`${TH} text-center`}>รับที่สาขา</th>
                <th className={`${TH} text-center`}>F_PAR</th>
                <th className={`${TH} text-center`}>F_PAY</th>
                <th className={`${TH} text-center`}>L_PAR</th>
                <th className={`${TH} text-center`}>L_PAY</th>
                <th className={`${TH} text-center`}>C.ยกเลิก</th>
                <th className={`${TH} text-center`}>วันที่ยกเลิก</th>
                <th className={`${TH} text-center`}>วันที่บันทึก</th>
                <th className={`${TH} text-center`}>ผู้บันทึก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={20} className="px-6 py-10 text-center text-sm text-gray-400">
                    ไม่พบรายการชำระค่างวดสำหรับใบรับชั่วคราวนี้
                  </td>
                </tr>
              ) : (
                rows.map((row) => <PaymentRow key={row.id} row={row} />)
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3 border-t border-slate-100 bg-slate-50 shrink-0">
          <BodyText className="text-[11px] text-slate-400">
            เลื่อนซ้าย-ขวาเพื่อดูคอลัมน์ทั้งหมด
          </BodyText>
          <button
            type="button"
            onClick={handleClose}
            className="px-8 py-2 bg-primary-100 text-primary-600 rounded-[18px] text-xs font-bold uppercase tracking-[0.15em] hover:bg-primary-200 transition-all active:scale-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

const PaymentRow = ({ row }: { row: InstallmentPaymentListItem }) => (
  <tr className="even:bg-slate-50/60 hover:bg-primary-50/40 transition-colors">
    <td className={`${TD} font-mono text-primary-600 font-bold`}>{row.contract_no}</td>
    <td className={`${TD} text-center`}>{row.branch}</td>
    <td className={`${TD} font-mono`}>{row.payment_ref_no}</td>
    <td className={`${TD} text-center`}>{row.payment_date}</td>
    <td className={`${TD} text-right text-rose-600 font-bold tabular-nums`}>
      {formatMoney(row.amount)}
    </td>
    <td className={`${TD} text-right tabular-nums`}>{formatMoney(row.discount)}</td>
    <td className={`${TD} text-right text-violet-600 font-semibold tabular-nums`}>
      {formatMoney(row.fine_amount)}
    </td>
    <td className={`${TD} text-right tabular-nums`}>{formatMoney(row.fine_discount)}</td>
    <td className={`${TD} text-right text-rose-600 font-bold tabular-nums`}>
      {formatMoney(row.net_amount)}
    </td>
    <td className={`${TD} text-center`}>{row.payment_type}</td>
    <td className={TD}>{row.cheque_no || '—'}</td>
    <td className={`${TD} text-center`}>{row.receive_branch}</td>
    <td className={`${TD} text-center`}>{row.f_par || '—'}</td>
    <td className={`${TD} text-center`}>{row.f_pay}</td>
    <td className={`${TD} text-center`}>{row.l_par || '—'}</td>
    <td className={`${TD} text-center`}>{row.l_pay}</td>
    <td className={`${TD} text-center`}>{row.cancel_status}</td>
    <td className={`${TD} text-center`}>{row.cancel_date || '—'}</td>
    <td className={`${TD} text-center`}>{row.record_date}</td>
    <td className={`${TD} text-center`}>{row.recorded_by}</td>
  </tr>
)
