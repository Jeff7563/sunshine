import { useState } from 'react'
import {
  TbCash,
  TbDownload,
  TbFolder,
  TbEdit,
  TbX,
} from 'react-icons/tb'
import { MdOutlinePayment } from 'react-icons/md'
import PageHeader from '@/components/layout/PageHeader'
import DashboardMainTable, { type DateFilterValue } from '@/components/data-display/DashboardMainTable'
import FeatureCard from '@/components/data-display/FeatureCard'
import { ScrollToTop } from '@/components/layout'
import { PAYMENT_METHOD_OPTIONS } from '../../constants'
import type { PaymentFormState } from '../../hooks/usePaymentForm'
import type { PaymentItem } from '../../type'

const statusLabel = (status: PaymentItem['status']) => {
  const map: Record<PaymentItem['status'], string> = {
    pending: 'รอดำเนินการ',
    completed: 'เรียบร้อย',
    cancelled: 'ยกเลิก',
    partial: 'ชำระบางส่วน',
  }
  return map[status] ?? status
}

export const PaymentDashboard = ({ formState }: { formState: PaymentFormState }) => {
  const {
    items,
    searchTerm,
    setSearchTerm,
    handleNew,
    openEdit,
    handleDelete,
    setViewMode,
  } = formState

  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    mode: 'range',
    from: '',
    to: '',
  })

  const filteredRecords = items.filter((item) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      item.payment_ref_no.toLowerCase().includes(q) ||
      item.customer_id.toLowerCase().includes(q) ||
      item.customer_name.toLowerCase().includes(q) ||
      item.receipt_no.toLowerCase().includes(q)

    if (!matchesSearch) return false

    if (dateFilter.from && item.payment_date < dateFilter.from) return false
    if (dateFilter.to && item.payment_date > dateFilter.to) return false

    return true
  })

  const handleExport = () => {
    window.alert('Export รายการรับชำระ (กำลังพัฒนา)')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
      <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
        <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
          <PageHeader
            icon={TbCash}
            title="รับชำระค่าต่างๆ (การเงิน)"
            breadcrumbs={[
              { label: 'การเงิน' },
              { label: 'บันทึกรับชำระ', active: true },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard
            icon={MdOutlinePayment}
            title="บันทึกรับชำระ"
            description="บันทึกการรับชำระค่างวดและค่าใช้จ่ายจากลูกค้า"
            variant="accent"
            onClick={() => void handleNew()}
          />
          <FeatureCard
            icon={TbCash}
            title="บันทึกรับเงินมัดจำ"
            description="บันทึกรับเงินมัดจำจากลูกหนี้"
            variant="default"
            onClick={() => setViewMode('deposit_form')}
          />
          <FeatureCard
            icon={TbFolder}
            title="บันทึกตั้งลูกหนี้อื่น"
            description="บันทึกตั้งยอดค้างชำระลูกหนี้อื่น"
            variant="premium"
            onClick={() => setViewMode('other_debtor_form')}
          />
        </div>

        <DashboardMainTable
          title="รายการประวัติการรับชำระ"
          subtitle="RECENT PAYMENT RECEIVING HISTORY"
          icon={TbFolder}
          data={filteredRecords}
          searchConfig={{
            value: searchTerm,
            onChange: setSearchTerm,
            placeholder: 'ค้นหาเลขที่ใบรับชั่วคราว, ลูกค้า, ใบเสร็จ...',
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
              header: 'ใบรับชั่วคราว',
              key: 'payment_ref_no',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              className: 'text-primary-600 font-bold group-hover:underline font-mono text-xs',
              width: '180px',
            },
            {
              header: 'วันที่รับเงิน',
              key: 'payment_date',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              width: '140px',
            },
            {
              header: 'ลูกค้า',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentItem) => (
                <div className="flex flex-col">
                  <span className="text-slate-700 font-mono text-xs">{item.customer_id}</span>
                  <span className="text-xs text-slate-500">{item.customer_name}</span>
                </div>
              ),
            },
            {
              header: 'ชำระโดย',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentItem) => (
                <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-[10px] font-bold border border-slate-100">
                  {PAYMENT_METHOD_OPTIONS.find((o) => o.code === item.payment_method)?.name ?? item.payment_method_name}
                </span>
              ),
              align: 'center',
              width: '120px',
            },
            {
              header: 'ยอดรับสุทธิ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentItem) => (
                <span className="font-bold text-slate-900 tabular-nums">
                  ฿{(item.grand_total ?? 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </span>
              ),
              align: 'right',
              width: '140px',
            },
            {
              header: 'ผู้บันทึก',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentItem) => (
                <div className="flex flex-col">
                  <span className="text-slate-700">{item.created_by || item.cashier_code || '-'}</span>
                  {item.created_at && (
                    <span className="text-[10px] text-slate-400">{item.created_at}</span>
                  )}
                </div>
              ),
              width: '160px',
            },
            {
              header: 'สถานะ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentItem) => (
                <span
                  className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${
                    item.status === 'completed'
                      ? 'bg-primary-50 text-primary-600 border-primary-100'
                      : item.status === 'cancelled'
                        ? 'bg-rose-50 text-rose-600 border-rose-100'
                        : 'bg-amber-50 text-amber-600 border-amber-100'
                  }`}
                >
                  {statusLabel(item.status)}
                </span>
              ),
              align: 'center',
            },
            {
              header: 'จัดการ',
              headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
              render: (item: PaymentItem) => (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      openEdit(item.id)
                    }}
                    className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                    title="แก้ไขรายการ"
                  >
                    <TbEdit size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      void handleDelete(item.id)
                    }}
                    className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                    title="ลบรายการ"
                  >
                    <TbX size={18} />
                  </button>
                </div>
              ),
              align: 'center',
              width: '80px',
            },
          ]}
          onRowClick={(record) => openEdit(record.id)}
          isWhiteHeader
        />
      </div>
      <ScrollToTop />
    </div>
  )
}
