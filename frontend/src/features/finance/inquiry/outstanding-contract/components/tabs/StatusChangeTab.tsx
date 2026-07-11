import { useEffect, useState } from 'react'
import { TbDeviceDesktop, TbPrinter } from 'react-icons/tb'
import Button from '@/components/forms/Button'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { StatusChangeRow } from '../../types'

interface StatusChangeTabProps {
  state: UseOutstandingContractReturn
}

const StatusChangeTab = ({ state }: StatusChangeTabProps) => {
  const { statusChangeTabData, hasSearched } = state
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    const firstId = statusChangeTabData?.rows[0]?.id ?? null
    setSelectedId(firstId)
  }, [statusChangeTabData])

  if (!hasSearched || !statusChangeTabData) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  const { contract_no, branch, rows } = statusChangeTabData
  const selected =
    rows.find((row: StatusChangeRow) => row.id === selectedId) ?? rows[0] ?? null

  return (
    <>
      <fieldset className="p-6 pb-2 flex flex-col gap-4 shrink-0 border-b border-zinc-100">
        <div className="grid grid-cols-12 gap-4">
          <ReadOnlyField label="เลขที่สัญญา" value={contract_no} className="col-span-12 md:col-span-6" />
          <ReadOnlyField label="สาขา" value={branch} className="col-span-12 md:col-span-6" />
        </div>
      </fieldset>

      <SectionBlock title="ประวัติการเปลี่ยนสถานะสัญญา" noBorderTop>
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
            <thead>
              <tr>
                <th className={`${TABLE_TH} w-8`} />
                <th className={TABLE_TH}>วันที่เปลี่ยนสถานะ</th>
                <th className={TABLE_TH}>จากสถานะ</th>
                <th className={TABLE_TH}>เป็นสถานะ</th>
                <th className={TABLE_TH}>จากพนักงานเก็บเงิน</th>
                <th className={TABLE_TH}>เป็นพนักงานเก็บเงิน</th>
                <th className={TABLE_TH}>ผู้เปลี่ยน</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className={TABLE_EMPTY}>
                    ไม่พบประวัติการเปลี่ยนสถานะสัญญา
                  </td>
                </tr>
              ) : (
                rows.map((row: StatusChangeRow) => {
                  const isSelected = selected?.id === row.id
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={`cursor-pointer ${
                        isSelected ? 'bg-primary-600 text-white' : TABLE_TR
                      }`}
                    >
                      <td className={`${TABLE_TD} text-center ${isSelected ? 'text-white' : 'text-zinc-400'}`}>
                        {isSelected ? '▶' : ''}
                      </td>
                      <td className={TABLE_TD}>{row.change_date}</td>
                      <td className={TABLE_TD}>{row.from_status || '—'}</td>
                      <td className={`${TABLE_TD} font-semibold`}>{row.to_status || '—'}</td>
                      <td className={TABLE_TD}>{row.from_collector || '—'}</td>
                      <td className={TABLE_TD}>{row.to_collector || '—'}</td>
                      <td className={TABLE_TD}>{row.changed_by}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-semibold text-zinc-600 mb-2">หมายเหตุ</label>
          <textarea
            readOnly
            value={selected?.remarks ?? ''}
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 resize-none"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-3 mt-6 pt-4 border-t border-zinc-100">
          <Button variant="outline" icon={TbPrinter} onClick={() => window.print()}>
            Print
          </Button>
          <Button variant="outline" icon={TbDeviceDesktop}>
            Screen
          </Button>
        </div>
      </SectionBlock>
    </>
  )
}

export default StatusChangeTab
