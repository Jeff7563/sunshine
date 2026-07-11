import { useEffect, useState } from 'react'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { CollectionTrackingRow } from '../../types'

interface CollectionTabProps {
  state: UseOutstandingContractReturn
}

const CollectionTab = ({ state }: CollectionTabProps) => {
  const { collectionTabData, hasSearched } = state
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    const firstId = collectionTabData?.rows[0]?.id ?? null
    setSelectedId(firstId)
  }, [collectionTabData])

  if (!hasSearched || !collectionTabData) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  const { contract_no, rows } = collectionTabData
  const selected =
    rows.find((row: CollectionTrackingRow) => row.id === selectedId) ?? rows[0] ?? null

  return (
    <SectionBlock title="รายละเอียดการติดตามหนี้" noBorderTop>
      <div className="flex justify-center mb-4">
        <ReadOnlyField label="เลขที่สัญญา" value={contract_no} className="w-full max-w-md" />
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
          <thead>
            <tr>
              <th className={`${TABLE_TH} w-8`} />
              <th className={TABLE_TH}>เลขที่สัญญา</th>
              <th className={`${TABLE_TH} text-center`}>ครั้งที่</th>
              <th className={TABLE_TH}>วันที่ติดต่อ</th>
              <th className={TABLE_TH}>ชื่อผู้ติดต่อ</th>
              <th className={TABLE_TH}>ประเภทการติดต่อ</th>
              <th className={TABLE_TH}>รหัสผู้บันทึก</th>
              <th className={TABLE_TH}>วันที่บันทึก</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className={TABLE_EMPTY}>
                  ไม่พบรายการติดตามหนี้
                </td>
              </tr>
            ) : (
              rows.map((row: CollectionTrackingRow) => {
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
                    <td className={`${TABLE_TD} font-mono ${isSelected ? '' : 'text-primary-600'}`}>
                      {row.contract_no}
                    </td>
                    <td className={`${TABLE_TD} text-center tabular-nums`}>{row.sequence_no}</td>
                    <td className={TABLE_TD}>{row.contact_date}</td>
                    <td className={TABLE_TD}>{row.contact_name}</td>
                    <td className={TABLE_TD}>{row.contact_type}</td>
                    <td className={`${TABLE_TD} font-mono`}>{row.recorder_code}</td>
                    <td className={TABLE_TD}>{row.record_date}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4">
        <textarea
          readOnly
          value={selected?.remarks ?? ''}
          rows={3}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-100 resize-none"
          placeholder="หมายเหตุ"
        />
      </div>
    </SectionBlock>
  )
}

export default CollectionTab
