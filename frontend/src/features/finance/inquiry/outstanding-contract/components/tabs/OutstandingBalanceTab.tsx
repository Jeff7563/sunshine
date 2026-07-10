import { useState } from 'react'
import { TbPhone, TbFolder, TbDownload } from 'react-icons/tb'
import { InputField, LookupInput } from '@/components/forms'
import type { LookupColumn } from '@/components/forms/LookupModal'
import DashboardMainTable, { type DateFilterValue } from '@/components/data-display/DashboardMainTable'
import { formatMoney, MOCK_CONTRACT_LOOKUP, MOCK_CUSTOMER_LOOKUP } from '../../constants'
import type { UseOutstandingContractReturn } from '../../view/useOutstandingContract'
import { SectionBlock } from '../shared'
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

  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    mode: 'range',
    from: '',
    to: '',
  })

  const filteredPurchaseRows = purchaseRows.filter((row) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      row.contract_no.toLowerCase().includes(q) ||
      row.customer_id.toLowerCase().includes(q) ||
      row.branch.toLowerCase().includes(q)
    if (!matchesSearch) return false
    if (dateFilter.from && row.sale_date < dateFilter.from) return false
    if (dateFilter.to && row.sale_date > dateFilter.to) return false
    return true
  })

  const purchaseTotals = filteredPurchaseRows.reduce(
    (acc: { sale_price: number; paid_amount: number; remaining_balance: number }, row: PurchaseRow) => ({
      sale_price: acc.sale_price + row.sale_price,
      paid_amount: acc.paid_amount + row.paid_amount,
      remaining_balance: acc.remaining_balance + row.remaining_balance,
    }),
    { sale_price: 0, paid_amount: 0, remaining_balance: 0 },
  )

  const guaranteeTotal = guaranteeRows.reduce((sum: number, row: GuaranteeRow) => sum + row.remaining_balance, 0)

  const handleExport = () => {
    window.alert('Export รายการสัญญา (กำลังพัฒนา)')
  }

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

        <DashboardMainTable
          title="รายการสัญญาที่ซื้อ"
          subtitle="PURCHASE CONTRACTS"
          icon={TbFolder}
          data={hasSearched ? filteredPurchaseRows : []}
          searchConfig={{
            value: searchTerm,
            onChange: setSearchTerm,
            placeholder: 'ค้นหาเลขที่สัญญา, รหัสลูกค้า, สาขา...',
          }}
          dateFilter={{
            value: dateFilter,
            onChange: setDateFilter,
            label: 'กรองวันที่',
          }}
          headerActions={
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
            >
              <TbDownload size={18} /> Export
            </button>
          }
          columns={[
            {
              header: 'เลขที่สัญญา',
              key: 'contract_no',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              className: 'text-primary-600 font-bold group-hover:underline font-mono text-xs',
              width: '160px',
            },
            {
              header: 'รหัสลูกค้า',
              key: 'customer_id',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              className: 'font-mono text-xs',
              width: '140px',
            },
            {
              header: 'ประเภท',
              key: 'debtor_type',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PurchaseRow) => (
                <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-[10px] font-bold border border-slate-100">
                  {item.debtor_type}
                </span>
              ),
              align: 'center',
              width: '80px',
            },
            {
              header: 'สาขา',
              key: 'branch',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              width: '150px',
            },
            {
              header: 'วันขาย',
              key: 'sale_date',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              width: '100px',
            },
            {
              header: 'ราคาขาย',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PurchaseRow) => (
                <span className="font-semibold text-slate-700 tabular-nums">
                  {formatMoney(item.sale_price)}
                </span>
              ),
              align: 'right',
              width: '120px',
            },
            {
              header: 'ชำระแล้ว',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PurchaseRow) => (
                <span className="font-semibold text-primary-600 tabular-nums">
                  {formatMoney(item.paid_amount)}
                </span>
              ),
              align: 'right',
              width: '120px',
            },
            {
              header: 'ล/น คงเหลือ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PurchaseRow) => (
                <span className="font-bold text-rose-600 tabular-nums">
                  {formatMoney(item.remaining_balance)}
                </span>
              ),
              align: 'right',
              width: '120px',
            },
            {
              header: '*',
              key: 'flag',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
              align: 'center',
              width: '50px',
            },
          ]}
          emptyMessage={hasSearched ? 'ไม่พบข้อมูล' : 'กรุณากรอกเงื่อนไขแล้วกดสอบถาม'}
          isWhiteHeader
          footer={
            hasSearched && filteredPurchaseRows.length > 0 ? (
              <tr className="bg-gray-50 border-t border-gray-200">
                <td colSpan={5} className="px-4 py-3 text-sm font-semibold text-zinc-600">
                  รวม {filteredPurchaseRows.length} สัญญา
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-sky-100 text-sky-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(purchaseTotals.sale_price)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-sky-100 text-sky-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(purchaseTotals.paid_amount)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-sky-100 text-sky-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(purchaseTotals.remaining_balance)}
                  </span>
                </td>
                <td />
              </tr>
            ) : null
          }
        />
      </SectionBlock>

      <SectionBlock title="การค้ำประกัน">
        <DashboardMainTable
          title="รายการค้ำประกัน"
          subtitle="GUARANTEE CONTRACTS"
          icon={TbFolder}
          data={hasSearched ? guaranteeRows : []}
          columns={[
            {
              header: 'เลขที่สัญญา',
              key: 'contract_no',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              className: 'text-primary-600 font-bold group-hover:underline font-mono text-xs',
              width: '160px',
            },
            {
              header: 'รหัสผู้ซื้อ',
              key: 'buyer_id',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              className: 'font-mono text-xs',
              width: '140px',
            },
            {
              header: 'ชื่อผู้ซื้อ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: GuaranteeRow) => (
                <div className="flex flex-col">
                  <span className="text-slate-700">{item.buyer_first_name}</span>
                  <span className="text-xs text-slate-500">{item.buyer_last_name}</span>
                </div>
              ),
            },
            {
              header: 'เลขตัวถัง',
              key: 'chassis_no',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              className: 'font-mono text-xs',
              width: '180px',
            },
            {
              header: 'วันขาย',
              key: 'sale_date',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              width: '100px',
            },
            {
              header: 'ล/น คงเหลือ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
              render: (item: GuaranteeRow) => (
                <span className="font-bold text-violet-700 tabular-nums">
                  {formatMoney(item.remaining_balance)}
                </span>
              ),
              align: 'right',
              width: '140px',
            },
          ]}
          emptyMessage={hasSearched ? 'ไม่พบข้อมูล' : 'กรุณากรอกเงื่อนไขแล้วกดสอบถาม'}
          isWhiteHeader
          footer={
            hasSearched && guaranteeRows.length > 0 ? (
              <tr className="bg-gray-50 border-t border-gray-200">
                <td colSpan={5} className="px-4 py-3 text-sm font-semibold text-zinc-600">
                  รวม {guaranteeRows.length} สัญญา
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-block min-w-[80px] px-2 py-1 bg-violet-100 text-violet-800 text-sm font-bold rounded tabular-nums">
                    {formatMoney(guaranteeTotal)}
                  </span>
                </td>
              </tr>
            ) : null
          }
        />
      </SectionBlock>
    </>
  )
}

export default OutstandingBalanceTab
