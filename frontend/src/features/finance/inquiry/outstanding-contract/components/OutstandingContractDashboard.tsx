import { useState } from 'react'
import {
  TbFileSearch,
  TbDownload,
  TbFolder,
  TbEye,
} from 'react-icons/tb'
import PageHeader from '@/components/layout/PageHeader'
import DashboardMainTable, { type DateFilterValue } from '@/components/data-display/DashboardMainTable'
import FeatureCard from '@/components/data-display/FeatureCard'
import { ScrollToTop } from '@/components/layout'
import { formatMoney } from '../constants'
import type { InquiryHistoryItem } from '../types'

const MOCK_INQUIRY_HISTORY: InquiryHistoryItem[] = [
  {
    id: 1,
    inquiry_date: '2026-07-10',
    contract_no: '1101-220156',
    customer_id: '11ARS0000765',
    customer_name: 'นายคำพอ อุดมไร่',
    branch: '11 สำนักงานใหญ่',
    remaining_balance: 31200,
    inquiry_by: 'admin',
    inquiry_by_name: 'ผู้ดูแลระบบ',
    created_at: '2026-07-10 09:30:00',
    status: 'completed',
  },
  {
    id: 2,
    inquiry_date: '2026-07-10',
    contract_no: '1102-220089',
    customer_id: '11ARS0000432',
    customer_name: 'นางสาวสมหญิง ใจดี',
    branch: '11 สำนักงานใหญ่',
    remaining_balance: 45600,
    inquiry_by: 'user01',
    inquiry_by_name: 'สมชาย พนักงาน',
    created_at: '2026-07-10 08:45:00',
    status: 'completed',
  },
  {
    id: 3,
    inquiry_date: '2026-07-09',
    contract_no: '1103-220234',
    customer_id: '11ARS0000891',
    customer_name: 'นายประยุทธ์ มั่นคง',
    branch: '12 สาขาย่อย',
    remaining_balance: 28500,
    inquiry_by: 'finance01',
    inquiry_by_name: 'วิไล การเงิน',
    created_at: '2026-07-09 14:20:00',
    status: 'completed',
  },
  {
    id: 4,
    inquiry_date: '2026-07-09',
    contract_no: '1104-220567',
    customer_id: '11ARS0001234',
    customer_name: 'นางมาลี สุขสันต์',
    branch: '11 สำนักงานใหญ่',
    remaining_balance: 52300,
    inquiry_by: 'admin',
    inquiry_by_name: 'ผู้ดูแลระบบ',
    created_at: '2026-07-09 11:15:00',
    status: 'completed',
  },
  {
    id: 5,
    inquiry_date: '2026-07-08',
    contract_no: '1105-220789',
    customer_id: '11ARS0000567',
    customer_name: 'นายวิชัย รุ่งเรือง',
    branch: '13 สาขาเหนือ',
    remaining_balance: 18900,
    inquiry_by: 'user02',
    inquiry_by_name: 'สมศรี บัญชี',
    created_at: '2026-07-08 16:40:00',
    status: 'completed',
  },
]

interface OutstandingContractDashboardProps {
  onNewInquiry: () => void
  onViewInquiry: (contractNo: string, customerId: string) => void
}

export const OutstandingContractDashboard = ({
  onNewInquiry,
  onViewInquiry,
}: OutstandingContractDashboardProps) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    mode: 'range',
    from: '',
    to: '',
  })

  const filteredRecords = MOCK_INQUIRY_HISTORY.filter((item) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      item.contract_no.toLowerCase().includes(q) ||
      item.customer_id.toLowerCase().includes(q) ||
      item.customer_name.toLowerCase().includes(q) ||
      item.inquiry_by_name.toLowerCase().includes(q)

    if (!matchesSearch) return false

    if (dateFilter.from && item.inquiry_date < dateFilter.from) return false
    if (dateFilter.to && item.inquiry_date > dateFilter.to) return false

    return true
  })

  const handleExport = () => {
    window.alert('Export รายการสอบถาม (กำลังพัฒนา)')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
      <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
        <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
          <PageHeader
            icon={TbFileSearch}
            title="สอบถามยอดค้างชำระ และ รายละเอียดสัญญา"
            breadcrumbs={[
              { label: 'การเงิน' },
              { label: 'สอบถาม' },
              { label: 'ยอดค้างชำระ', active: true },
            ]}
          />
        </div>

        <div className="max-w-xl">
          <FeatureCard
            icon={TbFileSearch}
            title="สอบถามยอดค้างชำระ"
            description="ค้นหาและดูรายละเอียดยอดค้างชำระ สัญญา และข้อมูลลูกค้า"
            variant="accent"
            onClick={onNewInquiry}
          />
        </div>

        <DashboardMainTable
          title="ประวัติการสอบถามล่าสุด"
          subtitle="RECENT INQUIRY HISTORY"
          icon={TbFolder}
          data={filteredRecords}
          searchConfig={{
            value: searchTerm,
            onChange: setSearchTerm,
            placeholder: 'ค้นหาเลขที่สัญญา, ลูกค้า, ผู้สอบถาม...',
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
              header: 'วันที่สอบถาม',
              key: 'inquiry_date',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              width: '120px',
            },
            {
              header: 'เลขที่สัญญา',
              key: 'contract_no',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              className: 'text-primary-600 font-bold group-hover:underline font-mono text-xs',
              width: '140px',
            },
            {
              header: 'ลูกค้า',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: InquiryHistoryItem) => (
                <div className="flex flex-col">
                  <span className="text-slate-700 font-mono text-xs">{item.customer_id}</span>
                  <span className="text-xs text-slate-500">{item.customer_name}</span>
                </div>
              ),
            },
            {
              header: 'สาขา',
              key: 'branch',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              width: '150px',
            },
            {
              header: 'ยอดค้างชำระ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: InquiryHistoryItem) => (
                <span className="font-bold text-rose-600 tabular-nums">
                  ฿{formatMoney(item.remaining_balance)}
                </span>
              ),
              align: 'right',
              width: '130px',
            },
            {
              header: 'ผู้สอบถาม',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: InquiryHistoryItem) => (
                <div className="flex flex-col">
                  <span className="text-slate-700 font-medium">{item.inquiry_by_name}</span>
                  <span className="text-[10px] text-slate-400">{item.inquiry_by}</span>
                </div>
              ),
              width: '160px',
            },
            {
              header: 'เวลา',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: InquiryHistoryItem) => (
                <span className="text-xs text-slate-500">{item.created_at}</span>
              ),
              width: '150px',
            },
            {
              header: 'สถานะ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: InquiryHistoryItem) => (
                <span
                  className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${
                    item.status === 'completed'
                      ? 'bg-primary-50 text-primary-600 border-primary-100'
                      : 'bg-amber-50 text-amber-600 border-amber-100'
                  }`}
                >
                  {item.status === 'completed' ? 'สอบถามแล้ว' : 'รอดำเนินการ'}
                </span>
              ),
              align: 'center',
              width: '120px',
            },
            {
              header: 'จัดการ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
              render: (item: InquiryHistoryItem) => (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onViewInquiry(item.contract_no, item.customer_id)
                    }}
                    className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                    title="ดูรายละเอียด"
                  >
                    <TbEye size={18} />
                  </button>
                </div>
              ),
              align: 'center',
              width: '80px',
            },
          ]}
          onRowClick={(record) => onViewInquiry(record.contract_no, record.customer_id)}
          isWhiteHeader
        />
      </div>
      <ScrollToTop />
    </div>
  )
}
