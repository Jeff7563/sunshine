import { formatMoney } from '../../constants'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { ReadOnlyField, SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH, TABLE_TR } from '../shared'
import type { AccessoryRow } from '../../types'

interface ProductDetailsTabProps {
  state: UseOutstandingContractReturn
}

const ProductDetailsTab = ({ state }: ProductDetailsTabProps) => {
  const { productDetails, accessories, hasSearched } = state
  const data = productDetails
  const accessoryTotal = accessories.reduce((sum: number, row: AccessoryRow) => sum + row.total_price, 0)

  if (!hasSearched || !data) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  return (
    <>
      <fieldset className="p-6 pb-2 flex flex-col gap-4 shrink-0 border-b border-zinc-100">
        <div className="grid grid-cols-12 gap-4">
          <ReadOnlyField label="เลขที่สัญญา" value={data.contract_no} className="col-span-12 md:col-span-6" />
          <ReadOnlyField label="สาขา" value={data.branch} className="col-span-12 md:col-span-6" />
        </div>
      </fieldset>

      <SectionBlock title="รายละเอียดรถ">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <ReadOnlyField label="เลขตัวถัง" value={data.chassis_no} />
          <ReadOnlyField label="เลขเครื่อง" value={data.engine_no} />
          <ReadOnlyField label="ค่าทำทะเบียน" value={formatMoney(data.registration_fee)} />
          <ReadOnlyField label="เลขทะเบียน" value={data.license_plate} />
          <ReadOnlyField label="วันจดทะเบียน" value={data.registration_date} />
          <ReadOnlyField label="วันหมดอายุทะเบียน" value={data.registration_expiry_date} />
          <ReadOnlyField label="เลขประกันชั้น" value={data.insurance_policy_no} />
          <ReadOnlyField label="วันคุ้มครอง" value={data.insurance_start_date} />
          <ReadOnlyField label="วันหมดอายุประกัน" value={data.insurance_expiry_date} />
          <ReadOnlyField label="เลข พ.ร.บ." value={data.compulsory_insurance_no} />
          <ReadOnlyField label="วันคุ้มครอง" value={data.compulsory_start_date} />
          <ReadOnlyField label="วันหมดอายุ พรบ." value={data.compulsory_expiry_date} />
          <ReadOnlyField label="ยี่ห้อ" value={data.brand} />
          <ReadOnlyField label="รุ่น" value={data.model} />
          <ReadOnlyField label="แบบ" value={data.body_type} />
          <ReadOnlyField label="สี" value={data.color} />
          <ReadOnlyField label="ขนาด" value={data.size_cc} />
          <ReadOnlyField label="สภาพ" value={data.condition} />
          <ReadOnlyField label="ปีที่ผลิต" value={data.manufacturing_year} />
          <ReadOnlyField label="บริษัทเจ้าหนี้" value={data.creditor_company} />
          <ReadOnlyField label="ประเภทสินค้า" value={data.product_type} />
          <ReadOnlyField label="เลขกุญแจ" value={data.key_no} />
          <ReadOnlyField label="เลขอ้างอิง" value={data.reference_no} />
          <ReadOnlyField label="วันที่ต่อทะเบียน" value={data.registration_renewal_date} />
        </div>
      </SectionBlock>

      <SectionBlock title="อุปกรณ์เสริม">
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
            <thead>
              <tr>
                <th className={`${TABLE_TH} w-8`} />
                <th className={TABLE_TH}>รหัสอุปกรณ์</th>
                <th className={TABLE_TH}>ชื่ออุปกรณ์</th>
                <th className={`${TABLE_TH} text-right`}>ราคาต่อหน่วย</th>
                <th className={`${TABLE_TH} text-right`}>จำนวน</th>
                <th className={`${TABLE_TH} text-right`}>ราคารวม</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {accessories.length === 0 ? (
                <tr>
                  <td colSpan={6} className={TABLE_EMPTY}>ไม่มีอุปกรณ์เสริม</td>
                </tr>
              ) : (
                accessories.map((row: AccessoryRow) => (
                  <tr key={row.id} className={TABLE_TR}>
                    <td className={`${TABLE_TD} text-center text-zinc-400`}>▶</td>
                    <td className={TABLE_TD}>{row.code}</td>
                    <td className={TABLE_TD}>{row.name}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.unit_price)}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{row.quantity}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.total_price)}</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 border-t border-gray-200">
                <td colSpan={3} className="px-3 py-2">
                  <span className="inline-block px-3 py-1 bg-violet-100 text-violet-800 text-sm font-bold rounded">
                    รวม {accessories.length} รายการ
                  </span>
                </td>
                <td colSpan={3} className="px-3 py-2 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-violet-100 text-violet-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(accessoryTotal)}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </SectionBlock>
    </>
  )
}

export default ProductDetailsTab
