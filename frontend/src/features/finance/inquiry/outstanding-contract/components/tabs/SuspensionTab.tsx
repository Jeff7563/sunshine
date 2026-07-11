import { formatMoney } from '../../constants'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { SuspensionScheduleRow } from '../../types'

interface SuspensionTabProps {
  state: UseOutstandingContractReturn
}

const ScheduleTable = ({
  title,
  rows,
}: {
  title: string
  rows: SuspensionScheduleRow[]
}) => (
  <div className="min-w-0 flex-1">
    <h3 className="text-xs font-bold text-zinc-700 mb-2">{title}</h3>
    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
        <thead>
          <tr>
            <th className={`${TABLE_TH} text-center`}>งวดที่</th>
            <th className={TABLE_TH}>วันดิว</th>
            <th className={`${TABLE_TH} text-right`}>ค่างวด</th>
            <th className={`${TABLE_TH} text-right`}>ภาษีค่างวด</th>
            <th className={`${TABLE_TH} text-right`}>มูลค่างวด</th>
            <th className={`${TABLE_TH} text-right`}>ชำระแล้ว</th>
            <th className={`${TABLE_TH} text-right`}>เงินต้น</th>
            <th className={`${TABLE_TH} text-right`}>ดอกผล</th>
            <th className={TABLE_TH}>ใบกำกับ</th>
            <th className={TABLE_TH}>วันที่ใบกำกับ</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={10} className={TABLE_EMPTY}>
                ไม่พบข้อมูล
              </td>
            </tr>
          ) : (
            rows.map((row: SuspensionScheduleRow) => (
              <tr key={row.id} className={TABLE_TR}>
                <td className={`${TABLE_TD} text-center tabular-nums`}>{row.installment_no}</td>
                <td className={TABLE_TD}>{row.due_date}</td>
                <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.installment_amount)}</td>
                <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.installment_tax)}</td>
                <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.installment_value)}</td>
                <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.paid_amount)}</td>
                <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.principal)}</td>
                <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.interest)}</td>
                <td className={`${TABLE_TD} font-mono text-primary-600`}>{row.invoice_no || '—'}</td>
                <td className={TABLE_TD}>{row.invoice_date || '—'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
)

const SuspensionTab = ({ state }: SuspensionTabProps) => {
  const { suspensionTabData, hasSearched } = state

  if (!hasSearched || !suspensionTabData) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  const { details, before_suspension, current_schedule } = suspensionTabData

  return (
    <>
      <SectionBlock title="รายละเอียดการพักชำระหนี้" noBorderTop>
        <div className="grid grid-cols-12 gap-4">
          <ReadOnlyField label="วิธีพักชำระหนี้" value={details.method} className="col-span-12 md:col-span-8" />
          <ReadOnlyField
            label="ครั้งที่"
            value={details.sequence_no}
            className="col-span-12 md:col-span-4"
          />
          <ReadOnlyField
            label="วันที่ขอพักชำระหนี้"
            value={details.request_date}
            className="col-span-12 md:col-span-4"
          />
          <ReadOnlyField
            label="เลขที่อนุมัติพักชำระ"
            value={details.approval_no}
            className="col-span-12 md:col-span-4"
          />
          <ReadOnlyField label="ผู้อนุมัติ" value={details.approver} className="col-span-12 md:col-span-4" />
          <ReadOnlyField
            label="พักชำระหนี้"
            value={`${details.suspension_months} เดือน`}
            className="col-span-12 md:col-span-4"
          />
          <ReadOnlyField
            label="ดิวแรกที่เริ่มพัก"
            value={details.first_installment_due}
            className="col-span-12 md:col-span-4"
          />
          <ReadOnlyField
            label="วันที่ดิวหลังพักชำระหนี้"
            value={details.due_after_suspension}
            className="col-span-12 md:col-span-4"
          />
          <ReadOnlyField
            label="เริ่มพักชำระหนี้ตั้งแต่งวดดิว"
            value={details.start_installment_no}
            className="col-span-12 md:col-span-4"
          />
          <ReadOnlyField
            label="ถึงงวดดิว"
            value={details.end_installment_no}
            className="col-span-12 md:col-span-4"
          />
          <ReadOnlyField
            label="จน.เงินที่ขอพักชำระหนี้"
            value={`${formatMoney(details.requested_amount)} บาท`}
            className="col-span-12 md:col-span-4"
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-semibold text-zinc-600 mb-2">หมายเหตุ</label>
          <textarea
            readOnly
            value={details.remarks}
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 resize-none"
          />
        </div>
      </SectionBlock>

      <SectionBlock title="ตารางภาระหนี้">
        <div className="flex flex-col xl:flex-row gap-6">
          <ScheduleTable title="ตารางภาระหนี้ก่อนพักชำระหนี้" rows={before_suspension} />
          <ScheduleTable title="ตารางภาระหนี้ปัจจุบัน" rows={current_schedule} />
        </div>
      </SectionBlock>
    </>
  )
}

export default SuspensionTab
