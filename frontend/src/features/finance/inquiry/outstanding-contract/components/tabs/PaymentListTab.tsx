import { formatMoney } from '../../constants'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { PaymentListRow } from '../../types'

interface PaymentListTabProps {
  state: UseOutstandingContractReturn
}

const SummaryItem = ({
  label,
  value,
  redLabel,
}: {
  label: string
  value: string
  redLabel?: boolean
}) => (
  <div className="flex items-center gap-3 min-w-0">
    <span className={`text-sm font-semibold shrink-0 ${redLabel ? 'text-rose-600' : 'text-gray-600'}`}>
      {label}
    </span>
    <span className="inline-block min-w-[100px] px-3 py-1.5 text-sm font-bold rounded-lg tabular-nums text-right bg-violet-100 text-violet-800">
      {value}
    </span>
  </div>
)

const PaymentListTab = ({ state }: PaymentListTabProps) => {
  const { paymentListRows, paymentListSummary, hasSearched } = state
  const summary = paymentListSummary

  if (!hasSearched || !summary) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  return (
    <>
      <SectionBlock title="รายการรับชำระเงิน" noBorderTop>
        <div className="grid grid-cols-12 gap-4 mb-4">
          <ReadOnlyField label="เลขที่สัญญา" value={summary.contract_no} className="col-span-12 md:col-span-6" />
          <ReadOnlyField label="สาขา" value={summary.branch} className="col-span-12 md:col-span-6" />
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
            <thead>
              <tr>
                <th className={TABLE_TH}>เลขที่ใบรับ</th>
                <th className={TABLE_TH}>วันที่รับ</th>
                <th className={TABLE_TH}>ชำระโดย</th>
                <th className={TABLE_TH}>ชำระค่า</th>
                <th className={TABLE_TH}>เลขที่เช็ค</th>
                <th className={TABLE_TH}>วันที่เช็ค</th>
                <th className={TABLE_TH}>เลขที่อ้างอิง</th>
                <th className={`${TABLE_TH} text-right`}>ยอดหักลูกหนี้</th>
                <th className={`${TABLE_TH} text-right`}>ส่วนลด</th>
                <th className={`${TABLE_TH} text-right`}>ชำระเบี้ยปรับ</th>
                <th className={`${TABLE_TH} text-right`}>ลดเบี้ยปรับ</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {paymentListRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className={TABLE_EMPTY}>
                    ไม่พบรายการรับชำระเงิน
                  </td>
                </tr>
              ) : (
                paymentListRows.map((row: PaymentListRow) => (
                  <tr key={row.id} className={TABLE_TR}>
                    <td className={`${TABLE_TD} font-mono text-primary-600`}>{row.receipt_no}</td>
                    <td className={TABLE_TD}>{row.receipt_date}</td>
                    <td className={TABLE_TD}>{row.paid_by}</td>
                    <td className={TABLE_TD}>{row.paid_for}</td>
                    <td className={TABLE_TD}>{row.cheque_no || '—'}</td>
                    <td className={TABLE_TD}>{row.cheque_date || '—'}</td>
                    <td className={TABLE_TD}>{row.reference_no || '—'}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.debtor_deduction)}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.discount)}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.penalty_paid)}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.penalty_discount)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionBlock>

      <SectionBlock title="Summary">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <SummaryItem label="รวม" value={`${paymentListRows.length} รายการ`} />
            <SummaryItem label="ราคาขาย" value={formatMoney(summary.sale_price)} />
            <SummaryItem
              label="ยอดลูกหนี้คงเหลือ"
              value={formatMoney(summary.remaining_balance)}
              redLabel
            />
            <SummaryItem label="ยอดคงเหลือหักเช็ค" value={formatMoney(summary.net_after_cheque)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <SummaryItem label="ยอดชำระ" value={formatMoney(summary.paid_amount)} />
            <SummaryItem label="ยอดเช็ครอเรียกเก็บ" value={formatMoney(summary.pending_cheque)} />
          </div>
        </div>
      </SectionBlock>
    </>
  )
}

export default PaymentListTab
