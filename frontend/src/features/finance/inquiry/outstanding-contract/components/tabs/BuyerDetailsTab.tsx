import { formatMoney } from '../../constants'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { BuyerAddressRow } from '../../types'

interface BuyerDetailsTabProps {
  state: UseOutstandingContractReturn
}

const BuyerDetailsTab = ({ state }: BuyerDetailsTabProps) => {
  const { buyerDetails, buyerAddresses, hasSearched } = state

  if (!hasSearched || !buyerDetails) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  const d = buyerDetails

  return (
    <>
      <SectionBlock title="ผู้ซื้อ" noBorderTop>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <ReadOnlyField label="รหัสลูกค้า" value={d.customer_id} className="col-span-12 lg:col-span-4" />

          <ReadOnlyField label="กลุ่ม" value={d.group} className="col-span-6 lg:col-span-2" />
          <ReadOnlyField label="เกรด" value={d.grade} className="col-span-6 lg:col-span-2" />
          <ReadOnlyField label="วันเกิด" value={d.birth_date} className="col-span-6 lg:col-span-4" />
          <ReadOnlyField label="ชื่อเล่น" value={d.nickname} className="col-span-6 lg:col-span-4" />

          <ReadOnlyField label="บัตรประจำตัว" value={d.id_card_type} className="col-span-12 lg:col-span-4" />
          <ReadOnlyField label="เลขที่" value={d.id_card_no} className="col-span-12 lg:col-span-4" />
          <ReadOnlyField label="ออกโดย" value={d.id_issued_by} className="col-span-12 lg:col-span-4" />

          <ReadOnlyField label="วันที่ออกบัตร" value={d.id_issue_date} className="col-span-6 lg:col-span-4" />
          <ReadOnlyField label="วันหมดอายุ" value={d.id_expiry_date} className="col-span-6 lg:col-span-4" />
          <ReadOnlyField label="อายุ" value={d.age} className="col-span-6 lg:col-span-4" />

          <ReadOnlyField label="อาชีพ" value={d.occupation} className="col-span-12 lg:col-span-4" />
          <ReadOnlyField label="ที่ทำงาน" value={d.workplace} className="col-span-12 lg:col-span-8" />

          <ReadOnlyField label="วงเงินเครดิต" value={formatMoney(d.credit_limit)} className="col-span-6 lg:col-span-4" />
          <ReadOnlyField label="เลขที่สมาชิก" value={d.member_no} className="col-span-6 lg:col-span-4" />
          <ReadOnlyField label="เบอร์มือถือ" value={d.mobile} className="col-span-12 lg:col-span-4" />

          <ReadOnlyField label="รายได้ต่อเดือน" value={formatMoney(d.monthly_income)} className="col-span-6 lg:col-span-4" />
          <ReadOnlyField
            label="รายได้พิเศษต่อปี"
            value={formatMoney(d.special_annual_income)}
            className="col-span-6 lg:col-span-4"
          />
          <ReadOnlyField
            label="ที่อยู่ที่ใช้ส่งเอกสาร"
            value={d.mailing_address_code}
            className="col-span-12 lg:col-span-4"
          />

          <ReadOnlyField label="หมายเหตุ" value={d.remarks} className="col-span-12" />
        </div>
      </SectionBlock>

      <SectionBlock title="ที่อยู่ผู้ซื้อ">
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
              {buyerAddresses.length === 0 ? (
                <tr>
                  <td colSpan={9} className={TABLE_EMPTY}>
                    ไม่พบที่อยู่ผู้ซื้อ
                  </td>
                </tr>
              ) : (
                buyerAddresses.map((row: BuyerAddressRow) => (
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
          <ReadOnlyField label="หมายเหตุ" value={d.address_remarks} />
        </div>
      </SectionBlock>
    </>
  )
}

export default BuyerDetailsTab
