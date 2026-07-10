import { useEffect, useMemo, useState } from 'react'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { LegalCaseRow } from '../../types'

interface LegalTabProps {
  state: UseOutstandingContractReturn
}

const LegalTab = ({ state }: LegalTabProps) => {
  const { legalTabData, hasSearched } = state
  const [onlyOpenCases, setOnlyOpenCases] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const filteredRows = useMemo(() => {
    const allRows = legalTabData?.rows ?? []
    return onlyOpenCases ? allRows.filter((row) => !row.case_close_no) : allRows
  }, [legalTabData?.rows, onlyOpenCases])

  useEffect(() => {
    const firstId = filteredRows[0]?.id ?? null
    setSelectedId(firstId)
  }, [filteredRows])

  if (!hasSearched || !legalTabData) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  const { contract_no } = legalTabData
  const selected =
    filteredRows.find((row: LegalCaseRow) => row.id === selectedId) ?? filteredRows[0] ?? null

  return (
    <SectionBlock title="กฎหมาย" noBorderTop>
      <div className="flex flex-wrap items-end gap-6 mb-4">
        <ReadOnlyField label="เลขที่สัญญา" value={contract_no} className="w-full max-w-xs" />
        <label className="flex items-center gap-2 cursor-pointer select-none pb-1">
          <input
            type="checkbox"
            checked={onlyOpenCases}
            onChange={(e) => setOnlyOpenCases(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm font-semibold text-rose-600">เฉพาะที่ยังไม่ปิดแฟ้มคดี</span>
        </label>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
          <thead>
            <tr>
              <th className={`${TABLE_TH} w-8`} />
              <th className={TABLE_TH}>เลขบัญชีฟ้อง</th>
              <th className={TABLE_TH}>เลขที่บัญชีดำ</th>
              <th className={TABLE_TH}>วันที่ตั้งแฟ้มคดี</th>
              <th className={TABLE_TH}>สถานะย่อย</th>
              <th className={TABLE_TH}>รายละเอียด</th>
              <th className={TABLE_TH}>เจ้าหน้าที่แฟ้มคดี</th>
              <th className={TABLE_TH}>เลขที่ปิดแฟ้มคดี</th>
              <th className={TABLE_TH}>เลขที่คดีแดง</th>
              <th className={TABLE_TH}>วันที่ปิดแฟ้มคดี</th>
              <th className={TABLE_TH}>รหัสสาเหตุปิดแฟ้มคดี</th>
              <th className={TABLE_TH}>รายละเอียด</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={12} className={TABLE_EMPTY}>
                  ไม่พบข้อมูลแฟ้มคดี
                </td>
              </tr>
            ) : (
              filteredRows.map((row: LegalCaseRow) => {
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
                      {row.litigation_account_no}
                    </td>
                    <td className={TABLE_TD}>{row.black_case_no || '—'}</td>
                    <td className={TABLE_TD}>{row.case_file_date || '—'}</td>
                    <td className={TABLE_TD}>{row.sub_status || '—'}</td>
                    <td className={TABLE_TD}>{row.details || '—'}</td>
                    <td className={TABLE_TD}>{row.case_officer || '—'}</td>
                    <td className={TABLE_TD}>{row.case_close_no || '—'}</td>
                    <td className={TABLE_TD}>{row.red_case_no || '—'}</td>
                    <td className={TABLE_TD}>{row.case_close_date || '—'}</td>
                    <td className={TABLE_TD}>{row.close_reason_code || '—'}</td>
                    <td className={TABLE_TD}>{row.close_details || '—'}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </SectionBlock>
  )
}

export default LegalTab
