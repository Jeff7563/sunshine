import { useEffect, useMemo, useState } from 'react'
import { formatMoney } from '../../constants'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { OtherDebtorPaymentRow, OtherDebtorRow } from '../../types'

interface OtherDebtorTabProps {
  state: UseOutstandingContractReturn
}

const SummaryBadge = ({ value }: { value: string }) => (
  <span className="inline-block min-w-[90px] px-3 py-1.5 text-sm font-bold rounded-lg tabular-nums text-right bg-violet-100 text-violet-800">
    {value}
  </span>
)

const OtherDebtorTab = ({ state }: OtherDebtorTabProps) => {
  const { otherDebtorTabData, hasSearched } = state
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const debtors = otherDebtorTabData?.debtors
  const payments = otherDebtorTabData?.payments

  useEffect(() => {
    const firstId = otherDebtorTabData?.debtors[0]?.id ?? null
    setSelectedId(firstId)
  }, [otherDebtorTabData])

  const selected =
    debtors?.find((row: OtherDebtorRow) => row.id === selectedId) ?? debtors?.[0] ?? null

  const totals = useMemo(
    () =>
      (debtors ?? []).reduce(
        (acc, row) => ({
          setup_amount: acc.setup_amount + row.setup_amount,
          paid_amount: acc.paid_amount + row.paid_amount,
          remaining_balance: acc.remaining_balance + row.remaining_balance,
          pending_cheque: acc.pending_cheque + row.pending_cheque,
          net_after_cheque: acc.net_after_cheque + row.net_after_cheque,
        }),
        {
          setup_amount: 0,
          paid_amount: 0,
          remaining_balance: 0,
          pending_cheque: 0,
          net_after_cheque: 0,
        },
      ),
    [debtors],
  )

  const filteredPayments = useMemo(() => {
    const allPayments = payments ?? []
    if (!selected) return allPayments
    return allPayments.filter(
      (row: OtherDebtorPaymentRow) => row.other_debtor_contract_no === selected.other_debtor_contract_no,
    )
  }, [payments, selected])

  if (!hasSearched || !otherDebtorTabData) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  const { contract_no } = otherDebtorTabData

  return (
    <>
      <fieldset className="p-6 pb-2 flex flex-col gap-4 shrink-0 border-b border-zinc-100">
        <ReadOnlyField label="เลขที่สัญญา" value={contract_no} className="max-w-md" />
      </fieldset>

      <SectionBlock title="ลูกหนี้อื่น" noBorderTop>
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
            <thead>
              <tr>
                <th className={`${TABLE_TH} w-8`} />
                <th className={TABLE_TH}>เลขที่สัญญาลูกหนี้อื่น</th>
                <th className={TABLE_TH}>เลขที่สัญญา</th>
                <th className={TABLE_TH}>สาขา</th>
                <th className={`${TABLE_TH} text-right`}>ยอดตั้งลูกหนี้</th>
                <th className={`${TABLE_TH} text-right`}>ชำระแล้ว</th>
                <th className={`${TABLE_TH} text-right`}>ล/น คงเหลือ</th>
                <th className={`${TABLE_TH} text-right`}>เช็ครอเรียกเก็บ</th>
                <th className={`${TABLE_TH} text-right`}>ยอดคงเหลือหักเช็ค</th>
                <th className={TABLE_TH}>ค้างชำระค่า</th>
                <th className={TABLE_TH}>รายละเอียดชำระค่า</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {(!debtors || debtors.length === 0) ? (
                <tr>
                  <td colSpan={11} className={TABLE_EMPTY}>
                    ไม่พบข้อมูลลูกหนี้อื่น
                  </td>
                </tr>
              ) : (
                debtors?.map((row: OtherDebtorRow) => {
                  const isSelected = selected?.id === row.id
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-primary-50/80' : 'hover:bg-gray-50/80'
                      }`}
                    >
                      <td className={`${TABLE_TD} text-center text-zinc-400`}>{isSelected ? '▶' : ''}</td>
                      <td className={`${TABLE_TD} font-mono text-primary-600`}>{row.other_debtor_contract_no}</td>
                      <td className={TABLE_TD}>{row.contract_no}</td>
                      <td className={TABLE_TD}>{row.branch}</td>
                      <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.setup_amount)}</td>
                      <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.paid_amount)}</td>
                      <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.remaining_balance)}</td>
                      <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.pending_cheque)}</td>
                      <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.net_after_cheque)}</td>
                      <td className={TABLE_TD}>{row.outstanding_for}</td>
                      <td className={TABLE_TD}>{row.payment_detail}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
            {debtors && debtors.length > 0 && (
              <tfoot>
                <tr className="bg-gray-50 border-t border-gray-200">
                  <td colSpan={4} className="px-3 py-2">
                    <span className="text-sm font-bold text-primary-600">รวม</span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <SummaryBadge value={formatMoney(totals.setup_amount)} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <SummaryBadge value={formatMoney(totals.paid_amount)} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <SummaryBadge value={formatMoney(totals.remaining_balance)} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <SummaryBadge value={formatMoney(totals.pending_cheque)} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <SummaryBadge value={formatMoney(totals.net_after_cheque)} />
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </SectionBlock>

      <SectionBlock title="รายการชำระลูกหนี้อื่น">
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
            <thead>
              <tr>
                <th className={`${TABLE_TH} w-8`} />
                <th className={TABLE_TH}>เลขที่สัญญาลูกหนี้อื่น</th>
                <th className={TABLE_TH}>เลขที่ใบรับ</th>
                <th className={TABLE_TH}>เลขที่ใบเสร็จ</th>
                <th className={TABLE_TH}>วันที่ชำระ</th>
                <th className={TABLE_TH}>ชำระโดย</th>
                <th className={`${TABLE_TH} text-right`}>ยอดชำระแล้ว</th>
                <th className={TABLE_TH}>วันที่บันทึก</th>
                <th className={TABLE_TH}>สถานะสัญญา</th>
                <th className={TABLE_TH}>วันที่ยกเลิก</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={10} className={TABLE_EMPTY}>
                    ไม่พบรายการชำระลูกหนี้อื่น
                  </td>
                </tr>
              ) : (
                filteredPayments.map((row: OtherDebtorPaymentRow) => (
                  <tr key={row.id} className={TABLE_TR}>
                    <td className={`${TABLE_TD} text-center text-zinc-400`}>▶</td>
                    <td className={`${TABLE_TD} font-mono text-primary-600`}>{row.other_debtor_contract_no}</td>
                    <td className={TABLE_TD}>{row.receipt_no}</td>
                    <td className={TABLE_TD}>{row.tax_invoice_no || '—'}</td>
                    <td className={TABLE_TD}>{row.payment_date}</td>
                    <td className={TABLE_TD}>{row.paid_by}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.paid_amount)}</td>
                    <td className={TABLE_TD}>{row.record_date}</td>
                    <td className={TABLE_TD}>{row.contract_status}</td>
                    <td className={TABLE_TD}>{row.cancel_date || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionBlock>
    </>
  )
}

export default OtherDebtorTab
