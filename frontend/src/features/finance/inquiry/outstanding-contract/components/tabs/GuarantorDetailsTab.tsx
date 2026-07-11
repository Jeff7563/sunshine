import { useEffect, useState } from 'react'
import { formatMoney } from '../../constants'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { BuyerAddressRow, GuarantorRecord } from '../../types'

interface GuarantorDetailsTabProps {
  state: UseOutstandingContractReturn
}

const GuarantorDetailsTab = ({ state }: GuarantorDetailsTabProps) => {
  const { guarantorTabData, hasSearched } = state
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    const firstId = guarantorTabData?.guarantors[0]?.id ?? null
    setSelectedId(firstId)
  }, [guarantorTabData])

  if (!hasSearched || !guarantorTabData) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  const { contract_no, branch, guarantors } = guarantorTabData
  const selected =
    guarantors.find((row: GuarantorRecord) => row.id === selectedId) ?? guarantors[0] ?? null

  return (
    <>
      <fieldset className="p-6 pb-2 flex flex-col gap-4 shrink-0 border-b border-zinc-100">
        <div className="grid grid-cols-12 gap-4">
          <ReadOnlyField label="เลขที่สัญญา" value={contract_no} className="col-span-12 md:col-span-6" />
          <ReadOnlyField label="สาขา" value={branch} className="col-span-12 md:col-span-6" />
        </div>
      </fieldset>

      <SectionBlock title="รายชื่อผู้ค้ำประกัน" noBorderTop>
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
            <thead>
              <tr>
                <th className={TABLE_TH}>ผู้ค้ำคนที่</th>
                <th className={TABLE_TH}>รหัสลูกค้า</th>
                <th className={TABLE_TH}>คำนำหน้าชื่อ</th>
                <th className={TABLE_TH}>ชื่อ</th>
                <th className={TABLE_TH}>นามสกุล</th>
                <th className={TABLE_TH}>ความสัมพันธ์</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {guarantors.length === 0 ? (
                <tr>
                  <td colSpan={6} className={TABLE_EMPTY}>
                    ไม่พบรายชื่อผู้ค้ำประกัน
                  </td>
                </tr>
              ) : (
                guarantors.map((row: GuarantorRecord) => {
                  const isSelected = selected?.id === row.id
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-primary-50/80' : 'hover:bg-gray-50/80'
                      }`}
                    >
                      <td className={`${TABLE_TD} text-center font-semibold`}>{row.guarantor_no}</td>
                      <td className={`${TABLE_TD} font-mono text-primary-600`}>{row.customer_id}</td>
                      <td className={TABLE_TD}>{row.title}</td>
                      <td className={TABLE_TD}>{row.first_name}</td>
                      <td className={TABLE_TD}>{row.last_name}</td>
                      <td className={TABLE_TD}>{row.relationship}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </SectionBlock>

      {selected && (
        <>
          <SectionBlock title="ผู้ค้ำประกัน">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <ReadOnlyField label="กลุ่ม" value={selected.group} className="col-span-6 lg:col-span-2" />
              <ReadOnlyField label="เกรด" value={selected.grade} className="col-span-6 lg:col-span-2" />
              <ReadOnlyField label="วันเกิด" value={selected.birth_date} className="col-span-6 lg:col-span-4" />
              <ReadOnlyField label="ชื่อเล่น" value={selected.nickname} className="col-span-6 lg:col-span-4" />

              <ReadOnlyField label="บัตรประจำตัว" value={selected.id_card_type} className="col-span-12 lg:col-span-4" />
              <ReadOnlyField label="เลขที่" value={selected.id_card_no} className="col-span-12 lg:col-span-4" />
              <ReadOnlyField label="ออกโดย" value={selected.id_issued_by} className="col-span-12 lg:col-span-4" />

              <ReadOnlyField label="วันที่ออกบัตร" value={selected.id_issue_date} className="col-span-6 lg:col-span-4" />
              <ReadOnlyField label="วันหมดอายุ" value={selected.id_expiry_date} className="col-span-6 lg:col-span-4" />
              <ReadOnlyField label="อายุ" value={`${selected.age} ปี`} className="col-span-6 lg:col-span-4" />

              <ReadOnlyField label="อาชีพ" value={selected.occupation} className="col-span-12 lg:col-span-4" />
              <ReadOnlyField label="ที่ทำงาน" value={selected.workplace} className="col-span-12 lg:col-span-8" />

              <ReadOnlyField
                label="วงเงินเครดิต"
                value={formatMoney(selected.credit_limit)}
                className="col-span-6 lg:col-span-4"
              />
              <ReadOnlyField label="เลขที่สมาชิก" value={selected.member_no} className="col-span-6 lg:col-span-4" />
              <ReadOnlyField label="เบอร์มือถือ" value={selected.mobile} className="col-span-12 lg:col-span-4" />

              <ReadOnlyField
                label="รายได้ต่อเดือน"
                value={formatMoney(selected.monthly_income)}
                className="col-span-6 lg:col-span-4"
              />
              <ReadOnlyField
                label="รายได้พิเศษต่อปี"
                value={formatMoney(selected.special_annual_income)}
                className="col-span-6 lg:col-span-4"
              />
              <ReadOnlyField
                label="ที่อยู่ที่ใช้ส่งเอกสาร"
                value={selected.mailing_address_code}
                className="col-span-12 lg:col-span-4"
              />

              <ReadOnlyField label="หมายเหตุ" value={selected.remarks} className="col-span-12" />
            </div>
          </SectionBlock>

          <SectionBlock title="ที่อยู่ผู้ค้ำ">
            <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
              <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr>
                    <th className={TABLE_TH}>ลำดับที่อยู่</th>
                    <th className={TABLE_TH}>บ้านเลขที่</th>
                    <th className={TABLE_TH}>ซอย</th>
                    <th className={TABLE_TH}>ถนน</th>
                    <th className={TABLE_TH}>หมู่บ้าน</th>
                    <th className={TABLE_TH}>ตำบล</th>
                    <th className={TABLE_TH}>อำเภอ</th>
                    <th className={TABLE_TH}>จังหวัด</th>
                    <th className={TABLE_TH}>รหัสไปรษณีย์</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {selected.addresses.length === 0 ? (
                    <tr>
                      <td colSpan={9} className={TABLE_EMPTY}>
                        ไม่พบที่อยู่ผู้ค้ำ
                      </td>
                    </tr>
                  ) : (
                    selected.addresses.map((row: BuyerAddressRow) => (
                      <tr key={row.id} className={TABLE_TR}>
                        <td className={`${TABLE_TD} text-center`}>{row.address_no}</td>
                        <td className={TABLE_TD}>{row.house_no || '—'}</td>
                        <td className={TABLE_TD}>{row.soi || '—'}</td>
                        <td className={TABLE_TD}>{row.road || '—'}</td>
                        <td className={TABLE_TD}>{row.village || '—'}</td>
                        <td className={TABLE_TD}>{row.sub_district || '—'}</td>
                        <td className={TABLE_TD}>{row.district || '—'}</td>
                        <td className={TABLE_TD}>{row.province || '—'}</td>
                        <td className={TABLE_TD}>{row.postal_code || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4">
              <ReadOnlyField label="หมายเหตุ" value={selected.address_remarks} />
            </div>
          </SectionBlock>
        </>
      )}
    </>
  )
}

export default GuarantorDetailsTab
