import { TbPhone } from 'react-icons/tb'
import { InputField, LookupInput } from '@/components/forms'
import type { LookupColumn } from '@/components/forms/LookupModal'
import { formatMoney, MOCK_CONTRACT_LOOKUP, MOCK_CUSTOMER_LOOKUP } from '../../constants'
import type { UseOutstandingContractReturn } from '../../hooks/useOutstandingContract'
import { SectionBlock, TABLE_EMPTY, TABLE_TD, TABLE_TH } from '../shared'
import type { PurchaseRow, GuaranteeRow } from '../../types'

const customerColumns: LookupColumn[] = [
  { key: 'code', label: 'รหัสลูกค้า', width: '140px' },
  { key: 'name', label: 'ชื่อ-สกุล' },
]

const contractColumns: LookupColumn[] = [
  { key: 'contract_no', label: 'เลขที่สัญญา', width: '140px' },
  { key: 'customer_id', label: 'รหัสลูกค้า', width: '140px' },
  { key: 'chassis_no', label: 'เลขตัวถัง' },
]

interface OutstandingBalanceTabProps {
  state: UseOutstandingContractReturn
}

const OutstandingBalanceTab = ({ state }: OutstandingBalanceTabProps) => {
  const {
    filters,
    setFilter,
    hasSearched,
    customerTitle,
    customerFirstName,
    customerLastName,
    purchaseRows,
    guaranteeRows,
  } = state

  const purchaseTotals = purchaseRows.reduce(
    (acc: { sale_price: number; paid_amount: number; remaining_balance: number }, row: PurchaseRow) => ({
      sale_price: acc.sale_price + row.sale_price,
      paid_amount: acc.paid_amount + row.paid_amount,
      remaining_balance: acc.remaining_balance + row.remaining_balance,
    }),
    { sale_price: 0, paid_amount: 0, remaining_balance: 0 },
  )

  const guaranteeTotal = guaranteeRows.reduce((sum: number, row: GuaranteeRow) => sum + row.remaining_balance, 0)

  return (
    <>
      <fieldset className="p-6 pb-2 flex flex-col gap-4 shrink-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-12 space-y-4">
            <div className="grid grid-cols-12 gap-4 items-end">
              <div className="col-span-12 md:col-span-6">
                <LookupInput
                  label="รหัสลูกค้า"
                  placeholder="รหัสลูกค้า"
                  value={filters.customer_id}
                  displayValue={filters.customer_id}
                  onChange={(val) => setFilter('customer_id', val)}
                  onSelect={(item) => {
                    const row = item as (typeof MOCK_CUSTOMER_LOOKUP)[0]
                    setFilter('customer_id', row.code)
                  }}
                  lookupColumns={customerColumns}
                  lookupData={MOCK_CUSTOMER_LOOKUP}
                  lookupTitle="เลือกลูกค้า"
                  allowManualInput
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <LookupInput
                  label="เลขที่สัญญา"
                  placeholder="เลขที่สัญญา"
                  value={filters.contract_no}
                  displayValue={filters.contract_no}
                  onChange={(val) => setFilter('contract_no', val)}
                  onSelect={(item) => {
                    const row = item as (typeof MOCK_CONTRACT_LOOKUP)[0]
                    setFilter('contract_no', row.contract_no)
                    setFilter('customer_id', row.customer_id)
                    setFilter('chassis_no', row.chassis_no)
                    setFilter('license_plate', row.license_plate)
                  }}
                  lookupColumns={contractColumns}
                  lookupData={MOCK_CONTRACT_LOOKUP}
                  lookupTitle="เลือกสัญญา"
                  allowManualInput
                />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 items-end">
              <div className="col-span-12 md:col-span-6">
                <LookupInput
                  label="เลขตัวถัง"
                  placeholder="เลขตัวถัง"
                  value={filters.chassis_no}
                  displayValue={filters.chassis_no}
                  onChange={(val) => setFilter('chassis_no', val)}
                  onSelect={(item) => {
                    const row = item as (typeof MOCK_CONTRACT_LOOKUP)[0]
                    setFilter('chassis_no', row.chassis_no)
                  }}
                  lookupColumns={contractColumns}
                  lookupData={MOCK_CONTRACT_LOOKUP}
                  lookupTitle="เลือกเลขตัวถัง"
                  allowManualInput
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <LookupInput
                  label="เลขทะเบียน"
                  placeholder="เลขทะเบียน"
                  value={filters.license_plate}
                  displayValue={filters.license_plate}
                  onChange={(val) => setFilter('license_plate', val)}
                  onSelect={(item) => {
                    const row = item as (typeof MOCK_CONTRACT_LOOKUP)[0]
                    setFilter('license_plate', row.license_plate)
                  }}
                  lookupColumns={contractColumns}
                  lookupData={MOCK_CONTRACT_LOOKUP}
                  lookupTitle="เลือกเลขทะเบียน"
                  allowManualInput
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-100">
              <label className="flex items-center gap-2 text-sm text-fuchsia-700 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.show_bad_debt}
                  onChange={(e) => setFilter('show_bad_debt', e.target.checked)}
                  className="rounded border-zinc-300"
                />
                (*) แสดงหนี้สูญ,แลกเปลี่ยน,รถยึดเปลี่ยนสภาพ
              </label>
              <button
                type="button"
                className="w-9 h-9 flex items-center justify-center rounded-lg border border-rose-200 text-rose-500 hover:bg-rose-50"
                title="โทร"
              >
                <TbPhone size={18} />
              </button>
            </div>
          </div>
        </div>
      </fieldset>

      <SectionBlock title="การซื้อ">
        <div className="flex flex-wrap items-center gap-3 pb-4 mb-4 border-b border-zinc-100">
          <span className="text-sm font-semibold text-zinc-600">ชื่อ-สกุล</span>
          <InputField hideLabel value={customerTitle} readOnly wrapperClass="w-16" />
          <InputField hideLabel value={customerFirstName} readOnly wrapperClass="w-40" />
          <InputField hideLabel value={customerLastName} readOnly wrapperClass="w-40" />
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left">
            <thead>
              <tr>
                <th className={`${TABLE_TH} w-8`} />
                <th className={TABLE_TH}>เลขที่สัญญา</th>
                <th className={TABLE_TH}>รหัสลูกค้า</th>
                <th className={TABLE_TH}>ประเภท ล/น</th>
                <th className={TABLE_TH}>สาขา</th>
                <th className={TABLE_TH}>วันขาย</th>
                <th className={`${TABLE_TH} text-right`}>ราคาขาย</th>
                <th className={`${TABLE_TH} text-right`}>ชำระแล้ว</th>
                <th className={`${TABLE_TH} text-right`}>ล/น คงเหลือ</th>
                <th className={`${TABLE_TH} text-center w-10`}>*</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {!hasSearched || purchaseRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className={TABLE_EMPTY}>
                    {hasSearched ? 'ไม่พบข้อมูล' : 'กรุณากรอกเงื่อนไขแล้วกดสอบถาม'}
                  </td>
                </tr>
              ) : (
                purchaseRows.map((row: PurchaseRow) => (
                  <tr key={row.id} className="hover:bg-gray-50/80">
                    <td className={`${TABLE_TD} text-center text-zinc-400`}>▶</td>
                    <td className={TABLE_TD}>{row.contract_no}</td>
                    <td className={TABLE_TD}>{row.customer_id}</td>
                    <td className={TABLE_TD}>{row.debtor_type}</td>
                    <td className={TABLE_TD}>{row.branch}</td>
                    <td className={TABLE_TD}>{row.sale_date}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.sale_price)}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums`}>{formatMoney(row.paid_amount)}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums font-semibold text-rose-600`}>
                      {formatMoney(row.remaining_balance)}
                    </td>
                    <td className={`${TABLE_TD} text-center`}>{row.flag || ''}</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 border-t border-gray-200">
                <td colSpan={6} className="px-3 py-2 text-sm font-semibold text-zinc-600">
                  รวม {purchaseRows.length} สัญญา
                </td>
                <td className="px-3 py-2 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-sky-100 text-sky-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(purchaseTotals.sale_price)}
                  </span>
                </td>
                <td className="px-3 py-2 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-sky-100 text-sky-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(purchaseTotals.paid_amount)}
                  </span>
                </td>
                <td className="px-3 py-2 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-sky-100 text-sky-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(purchaseTotals.remaining_balance)}
                  </span>
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </SectionBlock>

      <SectionBlock title="การค้ำประกัน">
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left">
            <thead>
              <tr>
                <th className={`${TABLE_TH} w-8`} />
                <th className={TABLE_TH}>เลขที่สัญญา</th>
                <th className={TABLE_TH}>รหัสผู้ซื้อ</th>
                <th className={TABLE_TH}>ชื่อผู้ซื้อ</th>
                <th className={TABLE_TH}>สกุลผู้ซื้อ</th>
                <th className={TABLE_TH}>เลขตัวถัง</th>
                <th className={TABLE_TH}>วันขาย</th>
                <th className={`${TABLE_TH} text-right`}>ล/น คงเหลือ</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {!hasSearched || guaranteeRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className={TABLE_EMPTY}>
                    {hasSearched ? 'ไม่พบข้อมูล' : 'กรุณากรอกเงื่อนไขแล้วกดสอบถาม'}
                  </td>
                </tr>
              ) : (
                guaranteeRows.map((row: GuaranteeRow) => (
                  <tr key={row.id} className="hover:bg-gray-50/80">
                    <td className={`${TABLE_TD} text-center text-zinc-400`}>▶</td>
                    <td className={TABLE_TD}>{row.contract_no}</td>
                    <td className={TABLE_TD}>{row.buyer_id}</td>
                    <td className={TABLE_TD}>{row.buyer_first_name}</td>
                    <td className={TABLE_TD}>{row.buyer_last_name}</td>
                    <td className={TABLE_TD}>{row.chassis_no}</td>
                    <td className={TABLE_TD}>{row.sale_date}</td>
                    <td className={`${TABLE_TD} text-right tabular-nums font-semibold text-violet-700`}>
                      {formatMoney(row.remaining_balance)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 border-t border-gray-200">
                <td colSpan={7} className="px-3 py-2 text-sm font-semibold text-zinc-600">
                  รวม {guaranteeRows.length} สัญญา
                </td>
                <td className="px-3 py-2 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-violet-100 text-violet-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(guaranteeTotal)}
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

export default OutstandingBalanceTab
