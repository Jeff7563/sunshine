import { useEffect, useState } from 'react'
import { TbArrowsMaximize, TbArrowsMinimize, TbFileInvoice, TbX } from 'react-icons/tb'
import { SectionTitle } from '@/components'
import { BodyText } from '@/components/data-display/Typography'
import { formatMoney } from '../../constants'
import type { PaymentFormState } from '../../view/controller'
import type { PaymentTaxInvoiceLine } from '../../type'
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate'

interface PaymentTaxInvoiceModalProps {
  formState: PaymentFormState
  open: boolean
  onClose: () => void
}

const TH =
  'px-3 py-2 text-xs font-semibold text-gray-600 bg-gray-50 border-b border-r border-gray-200 last:border-r-0 whitespace-nowrap'
const TD = 'px-3 py-2 text-xs text-gray-700 border-r border-gray-100 last:border-r-0 whitespace-nowrap'

const inputCls =
  'w-full h-8 px-2 text-xs border border-gray-200 rounded outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-500/20 bg-white'

/** Popup จัดการใบกำกับภาษี (Tools > ใบกำกับ) */
export const PaymentTaxInvoiceModal = ({
  formState,
  open,
  onClose,
}: PaymentTaxInvoiceModalProps) => {
  const { formData, taxInvoiceLines, updateTaxInvoiceLine, applyTaxInvoiceToForm } = formState
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!open) setExpanded(false)
  }, [open])

  const contractNo = formData.payment_lines[0]?.contract_no || ''

  const handleClose = () => {
    applyTaxInvoiceToForm()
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
            : 'w-[min(96vw,1100px)] max-h-[min(720px,88vh)] rounded-2xl'
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 bg-[#1a1a1a] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40 shrink-0">
              <TbFileInvoice size={20} className="text-primary-500" />
            </div>
            <div className="min-w-0">
              <SectionTitle as="h3" className="text-base font-bold text-white tracking-tight truncate">
                จัดการใบกำกับภาษี
              </SectionTitle>
              <BodyText className="text-[11px] text-slate-400 mt-0.5 truncate">
                {contractNo ? `สัญญา: ${contractNo}` : 'เพิ่มรายการชำระเพื่อจัดการใบกำกับ'}
                {formData.customer_id ? ` · ลูกค้า: ${formData.customer_id}` : ''}
                {taxInvoiceLines.length ? ` · ${taxInvoiceLines.length} รายการ` : ''}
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
          <table className="min-w-[980px] w-full border-collapse">
            <thead className="sticky top-0 z-10">
              <tr>
                <th className={`${TH} text-center w-12`}>ลำดับ</th>
                <th className={`${TH} text-center w-14`}>รหัส</th>
                <th className={`${TH} text-left min-w-[140px]`}>ชำระค่า</th>
                <th className={`${TH} text-right w-[100px]`}>จำนวนเงิน</th>
                <th className={`${TH} text-right w-[110px]`}>มูลค่าก่อนภาษี</th>
                <th className={`${TH} text-right w-[90px]`}>ภาษี</th>
                <th className={`${TH} text-right w-[100px]`}>รวม</th>
                <th className={`${TH} text-left min-w-[140px]`}>เลขที่ใบกำกับ</th>
                <th className={`${TH} text-center w-[120px]`}>วันที่ใบกำกับ</th>
                <th className={`${TH} text-center w-16`}>พิมพ์</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {taxInvoiceLines.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-10 text-center text-sm text-gray-400">
                    ยังไม่มีรายการชำระ — กรุณาเพิ่มรายการในตารางรับชำระค่างวดก่อน
                  </td>
                </tr>
              ) : (
                taxInvoiceLines.map((row) => (
                  <TaxInvoiceRow key={row.id} row={row} onUpdate={updateTaxInvoiceLine} />
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3 border-t border-slate-100 bg-slate-50 shrink-0">
          <BodyText className="text-[11px] text-slate-400">
            กรอกเลขที่และวันที่ใบกำกับในแต่ละรายการ · บันทึกลงฟอร์มเมื่อปิด
          </BodyText>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={taxInvoiceLines.length === 0}
              className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              พิมพ์ใบกำกับ
            </button>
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
    </div>
  )
}

const TaxInvoiceRow = ({
  row,
  onUpdate,
}: {
  row: PaymentTaxInvoiceLine
  onUpdate: PaymentFormState['updateTaxInvoiceLine']
}) => {
  const canEditDate = useCanEditDate()
  return (
  <tr className="even:bg-slate-50/60 hover:bg-primary-50/30 transition-colors">
    <td className={`${TD} text-center font-semibold text-slate-600`}>{row.line_no}</td>
    <td className={`${TD} text-center font-mono text-slate-700`}>{row.pay_item_code || '—'}</td>
    <td className={TD}>{row.description || '—'}</td>
    <td className={`${TD} text-right tabular-nums`}>{formatMoney(row.amount)}</td>
    <td className={`${TD} text-right text-blue-600 tabular-nums font-medium`}>
      {formatMoney(row.base_amount)}
    </td>
    <td className={`${TD} text-right text-rose-600 tabular-nums font-medium`}>
      {formatMoney(row.vat_amount)}
    </td>
    <td className={`${TD} text-right font-bold text-slate-900 tabular-nums`}>
      {formatMoney(row.total_amount)}
    </td>
    <td className={`${TD} p-1`}>
      <input
        type="text"
        value={row.invoice_no}
        placeholder="เลขที่ใบกำกับ"
        aria-label={`เลขที่ใบกำกับ รายการที่ ${row.line_no}`}
        onChange={(e) => onUpdate(row.id, { invoice_no: e.target.value })}
        className={`${inputCls} font-mono`}
      />
    </td>
    <td className={`${TD} p-1`}>
      <input
        type="date"
        value={row.invoice_date}
        aria-label={`วันที่ใบกำกับ รายการที่ ${row.line_no}`}
        onChange={(e) => onUpdate(row.id, { invoice_date: e.target.value })}
        disabled={!canEditDate}
        className={inputCls}
      />
    </td>
    <td className={`${TD} text-center`}>
      <input
        type="checkbox"
        checked={row.print_flag}
        aria-label={`พิมพ์ใบกำกับ รายการที่ ${row.line_no}`}
        onChange={(e) => onUpdate(row.id, { print_flag: e.target.checked })}
        className="w-4 h-4 accent-primary-500 cursor-pointer"
      />
    </td>
  </tr>
  )
}
