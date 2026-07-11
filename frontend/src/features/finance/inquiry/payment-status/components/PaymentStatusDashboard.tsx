import { useState } from 'react';
import { TbDownload, TbEye, TbFolder, TbReportMoney } from 'react-icons/tb';
import PageHeader from '@/components/layout/PageHeader';
import DashboardMainTable, { type DateFilterValue } from '@/components/data-display/DashboardMainTable';
import FeatureCard from '@/components/data-display/FeatureCard';
import { ScrollToTop } from '@/components/layout';
import { formatMoney } from '../constants';
import type { PaymentStatusInquiryHistoryItem } from '../types';

const MOCK_INQUIRY_HISTORY: PaymentStatusInquiryHistoryItem[] = [
  {
    id: 1,
    inquiry_date: '2026-07-10',
    branch_code: '12',
    branch_name: '12 เต่างอย',
    machine_code: 'CSH-001',
    machine_name: 'เครื่องเก็บเงิน 1',
    date_from: '2026-07-10',
    date_to: '2026-07-10',
    total_received: 20700,
    inquiry_by: 'admin',
    inquiry_by_name: 'ผู้ดูแลระบบ',
    created_at: '2026-07-10 09:30:00',
    status: 'completed',
  },
  {
    id: 2,
    inquiry_date: '2026-07-10',
    branch_code: '12',
    branch_name: '12 เต่างอย',
    machine_code: 'CSH-002',
    machine_name: 'เครื่องเก็บเงิน 2',
    date_from: '2026-07-10',
    date_to: '2026-07-10',
    total_received: 15600,
    inquiry_by: 'finance01',
    inquiry_by_name: 'วิไล การเงิน',
    created_at: '2026-07-10 10:45:00',
    status: 'completed',
  },
  {
    id: 3,
    inquiry_date: '2026-07-09',
    branch_code: '11',
    branch_name: '11 สำนักงานใหญ่',
    machine_code: 'CSH-001',
    machine_name: 'เครื่องเก็บเงิน 1',
    date_from: '2026-07-09',
    date_to: '2026-07-09',
    total_received: 9800,
    inquiry_by: 'user01',
    inquiry_by_name: 'สมชาย พนักงาน',
    created_at: '2026-07-09 14:20:00',
    status: 'completed',
  },
  {
    id: 4,
    inquiry_date: '2026-07-09',
    branch_code: '12',
    branch_name: '12 เต่างอย',
    machine_code: 'CSH-001',
    machine_name: 'เครื่องเก็บเงิน 1',
    date_from: '2026-07-09',
    date_to: '2026-07-09',
    total_received: 4300,
    inquiry_by: 'user02',
    inquiry_by_name: 'สมศรี บัญชี',
    created_at: '2026-07-09 16:00:00',
    status: 'completed',
  },
];

interface PaymentStatusDashboardProps {
  onNewInquiry: () => void;
  onViewInquiry: (item: PaymentStatusInquiryHistoryItem) => void;
}

export const PaymentStatusDashboard = ({
  onNewInquiry,
  onViewInquiry,
}: PaymentStatusDashboardProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    mode: 'range',
    from: '',
    to: '',
  });

  const filteredRecords = MOCK_INQUIRY_HISTORY.filter((item) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      item.branch_code.toLowerCase().includes(q) ||
      item.branch_name.toLowerCase().includes(q) ||
      item.machine_code.toLowerCase().includes(q) ||
      item.machine_name.toLowerCase().includes(q) ||
      item.inquiry_by_name.toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (dateFilter.from && item.inquiry_date < dateFilter.from) return false;
    if (dateFilter.to && item.inquiry_date > dateFilter.to) return false;
    return true;
  });

  const handleExport = () => {
    window.alert('Export รายการสอบถาม (กำลังพัฒนา)');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
      <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
        <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
          <PageHeader
            icon={TbReportMoney}
            title="สอบถาม Status การรับเงิน"
            breadcrumbs={[
              { label: 'การเงิน' },
              { label: 'สอบถาม' },
              { label: 'สอบถาม Status การรับเงิน', active: true },
            ]}
          />
        </div>

        <div className="max-w-xl">
          <FeatureCard
            icon={TbReportMoney}
            title="สอบถาม Status การรับเงิน"
            description="ค้นหาและตรวจสอบสถานะการรับเงิน ยอดยกมา ยอดรับ และยอดนำฝากตามสาขาและเครื่องเก็บเงิน"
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
            placeholder: 'ค้นหาสาขา, เครื่องเก็บเงิน, ผู้สอบถาม...',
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
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              width: '120px',
            },
            {
              header: 'สาขา',
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentStatusInquiryHistoryItem) => (
                <div className="flex flex-col">
                  <span className="text-primary-600 font-bold font-mono text-xs">{item.branch_code}</span>
                  <span className="text-xs text-slate-500">{item.branch_name}</span>
                </div>
              ),
              width: '150px',
            },
            {
              header: 'เครื่องเก็บเงิน',
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentStatusInquiryHistoryItem) => (
                <div className="flex flex-col">
                  <span className="text-slate-700 font-mono text-xs">{item.machine_code}</span>
                  <span className="text-xs text-slate-500">{item.machine_name}</span>
                </div>
              ),
              width: '160px',
            },
            {
              header: 'ช่วงวันที่',
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentStatusInquiryHistoryItem) => (
                <span className="text-xs text-slate-600">
                  {item.date_from}
                  {item.date_to && item.date_to !== item.date_from ? ` – ${item.date_to}` : ''}
                </span>
              ),
              width: '160px',
            },
            {
              header: 'ยอดเงินรับรวม',
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentStatusInquiryHistoryItem) => (
                <span className="font-bold text-emerald-600 tabular-nums">
                  ฿{formatMoney(item.total_received)}
                </span>
              ),
              align: 'right',
              width: '130px',
            },
            {
              header: 'ผู้สอบถาม',
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentStatusInquiryHistoryItem) => (
                <div className="flex flex-col">
                  <span className="text-slate-700 font-medium">{item.inquiry_by_name}</span>
                  <span className="text-[10px] text-slate-400">{item.inquiry_by}</span>
                </div>
              ),
              width: '160px',
            },
            {
              header: 'เวลา',
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentStatusInquiryHistoryItem) => (
                <span className="text-xs text-slate-500">{item.created_at}</span>
              ),
              width: '150px',
            },
            {
              header: 'สถานะ',
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
              render: (item: PaymentStatusInquiryHistoryItem) => (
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
              headerClassName:
                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
              render: (item: PaymentStatusInquiryHistoryItem) => (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewInquiry(item);
                  }}
                  className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                  title="ดูรายละเอียด"
                >
                  <TbEye size={18} />
                </button>
              ),
              align: 'center',
              width: '80px',
            },
          ]}
          onRowClick={onViewInquiry}
          isWhiteHeader
        />
      </div>
      <ScrollToTop />
    </div>
  );
};
