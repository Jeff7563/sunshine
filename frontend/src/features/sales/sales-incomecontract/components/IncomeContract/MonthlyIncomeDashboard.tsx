import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TbFileInvoice,
  TbReceipt,
  TbCheck,
  TbActivity,
  TbCurrencyBaht,
  TbRefresh,
  TbPlus,
  TbEdit,
} from 'react-icons/tb';
import { DashboardMainTable } from '@/components/data-display';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { usePagination } from '@/shared';
import { useSalesDashboardStore } from '../../../sales-dashboard/store';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import Button from '@/components/forms/Button';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_DATA = [
  {
    id: 1,
    contractNo: 'CT-2026-0001',
    docNo: 'MRR-2026-0001',
    month: 'พฤษภาคม',
    year: '2569',
    branch: 'สาขาหลัก',
    customerName: 'สมชาย ใจดี',
    vehicle: 'Honda Wave 125i',
    totalRevenue: 52500,
    totalCost: 38000,
    netProfit: 14500,
    status: 'เสร็จสิ้น',
  },
  {
    id: 2,
    contractNo: 'CT-2026-0002',
    docNo: 'MRR-2026-0002',
    month: 'พฤษภาคม',
    year: '2569',
    branch: 'สาขาเหนือ',
    customerName: 'วิมล รักดี',
    vehicle: 'Yamaha NMAX 155',
    totalRevenue: 78200,
    totalCost: 60000,
    netProfit: 18200,
    status: 'รอดำเนินการ',
  },
  {
    id: 3,
    contractNo: 'CT-2026-0003',
    docNo: 'MRR-2026-0003',
    month: 'เมษายน',
    year: '2569',
    branch: 'สาขาหลัก',
    customerName: 'ประเสริฐ มีสุข',
    vehicle: 'Honda PCX 160',
    totalRevenue: 95000,
    totalCost: 71000,
    netProfit: 24000,
    status: 'เสร็จสิ้น',
  },
];

// ─── Metric Card ──────────────────────────────────────────────────────────────
const MetricCard = ({
  title, value, icon, trend, trendUp = true, onClick,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  onClick?: () => void;
}) => (
  <div
    onClick={onClick}
    className={`bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group ${onClick ? 'cursor-pointer' : ''}`}
  >
    <div className="flex justify-between items-start mb-2 relative z-10">
      <div>
        <BodyText className="text-slate-500 font-medium text-sm">{title}</BodyText>
        <SectionTitle className="font-bold text-slate-800 mt-0.5 text-2xl">{value}</SectionTitle>
      </div>
      <div className="p-2.5 rounded-xl bg-primary-50 text-primary-500">
        {icon}
      </div>
    </div>
    {trend && (
      <div className="flex items-center gap-1.5 mt-2 relative z-10">
        <BodyText className={`text-xs font-medium ${trendUp ? 'text-primary-600' : 'text-amber-600'}`}>
          {trend}
        </BodyText>
      </div>
    )}
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const MonthlyIncomeDashboard = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const [statusFilter, setStatusFilter] = useState<any>('all');

  const filteredData = useMemo(() => {
    return MOCK_DATA.filter(item => {
      if (statusFilter === 'all') return true;
      if (statusFilter === 'done') return item.status === 'เสร็จสิ้น';
      if (statusFilter === 'pending') return item.status === 'รอดำเนินการ';
      return true;
    });
  }, [statusFilter]);

  const pageSize = 10;
  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: filteredData,
    pageSize,
    resetDeps: [filteredData],
  });

  const summary = {
    total: MOCK_DATA.length,
    totalRevenue: MOCK_DATA.reduce((a, c) => a + c.totalRevenue, 0),
    completed: MOCK_DATA.filter(i => i.status === 'เสร็จสิ้น').length,
    pending: MOCK_DATA.filter(i => i.status === 'รอดำเนินการ').length,
    netProfit: MOCK_DATA.reduce((a, c) => a + c.netProfit, 0),
  };

  const columns = [
    {
      header: 'เลขที่สัญญา',
      key: 'contractNo',
      width: '12%',
      render: (item: any) => <span className="font-semibold text-blue-600">{item.contractNo}</span>,
    },
    {
      header: 'เลขที่เอกสาร',
      key: 'docNo',
      width: '12%',
      render: (item: any) => <span className="font-semibold text-gray-900">{item.docNo}</span>,
    },
    {
      header: 'เดือน/ปี',
      key: 'month',
      width: '10%',
      align: 'center' as const,
      render: (item: any) => <span className="text-sm text-gray-700">{item.month} {item.year}</span>,
    },
    {
      header: 'สาขา',
      key: 'branch',
      width: '10%',
      render: (item: any) => <span className="text-sm text-gray-700">{item.branch}</span>,
    },
    {
      header: 'ชื่อลูกค้า',
      key: 'customerName',
      width: '14%',
      render: (item: any) => <span className="text-sm font-medium text-gray-900">{item.customerName}</span>,
    },
    {
      header: 'รถ',
      key: 'vehicle',
      width: '14%',
      render: (item: any) => <span className="text-sm text-gray-700">{item.vehicle}</span>,
    },
    {
      header: 'รายได้รวม',
      key: 'totalRevenue',
      width: '10%',
      align: 'right' as const,
      render: (item: any) => (
        <span className="text-sm font-semibold text-gray-800">
          {item.totalRevenue.toLocaleString('th-TH')}
        </span>
      ),
    },
    {
      header: 'กำไรสุทธิ',
      key: 'netProfit',
      width: '10%',
      align: 'right' as const,
      render: (item: any) => (
        <span className={`text-sm font-bold ${item.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
          {item.netProfit.toLocaleString('th-TH')}
        </span>
      ),
    },
    {
      header: 'สถานะ',
      key: 'status',
      width: '8%',
      align: 'center' as const,
      render: (item: any) => {
        const isDone = item.status === 'เสร็จสิ้น';
        return (
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {item.status}
          </span>
        );
      },
    },
    {
      header: '',
      key: 'actions',
      width: '6%',
      align: 'right' as const,
      render: (_item: any) => (
        <Button size="sm" variant="outline" icon={TbEdit} onClick={() => navigate('/sales/mrr/form')}>
          แก้ไข
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">

      {/* 1. Header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
          <div>
            <SectionTitle as="h1" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <BodyText as="span" className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                <TbFileInvoice size={22} />
              </BodyText>
              แดชบอร์ดสรุปรายได้ประจำเดือน (MRR)
            </SectionTitle>
            <BodyText as="p" className="text-sm font-medium text-slate-500 mt-1">
              ตรวจสอบรายได้ ต้นทุน และกำไรสุทธิรายสัญญาในหน้าเดียว
            </BodyText>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/sales/mrr/form')}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-3 py-2 text-sm font-bold text-primary-text shadow-sm hover:bg-primary-600 transition"
            >
              <TbPlus className="h-4 w-4" />
              เพิ่มรายการใหม่
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
            >
              <TbRefresh className="h-4 w-4" />
              รีเฟรชข้อมูล
            </button>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <MetricCard
            title="รายการทั้งหมด"
            value={`${summary.total} รายการ`}
            icon={<TbReceipt size={20} />}
            trend="สัญญาที่มีการบันทึก MRR"
            trendUp={true}
            onClick={() => setStatusFilter('all')}
          />
          <MetricCard
            title="รายได้รวมทั้งหมด"
            value={`${summary.totalRevenue.toLocaleString('th-TH')} ฿`}
            icon={<TbCurrencyBaht size={20} />}
            trend="รายได้รวมทุกสัญญา"
            trendUp={true}
          />
          <MetricCard
            title="กำไรสุทธิรวม"
            value={`${summary.netProfit.toLocaleString('th-TH')} ฿`}
            icon={<TbActivity size={20} />}
            trend="หลังหักต้นทุนทั้งหมด"
            trendUp={summary.netProfit >= 0}
          />
          <MetricCard
            title="เสร็จสิ้นแล้ว"
            value={`${summary.completed} / ${summary.total}`}
            icon={<TbCheck size={20} />}
            trend={`รออีก ${summary.pending} รายการ`}
            trendUp={true}
            onClick={() => setStatusFilter('done')}
          />
        </div>
      </div>

      {/* 2. Filter + Table */}
      <div className="flex flex-col gap-3">
        <FilterPanel
          filters={{ ...filters, status: statusFilter }}
          onChange={(f: any) => {
            if (f.status !== undefined) setStatusFilter(f.status);
            else setFilters(f);
          }}
          onReset={() => { setStatusFilter('all'); resetFilters(); }}
          hideSource={true}
          hideOpenForSale={true}
          customDocumentOptions={['all', 'สรุปรายได้']}
          customStatusOptions={[
            { value: 'all', label: 'ทั้งหมด' },
            { value: 'done', label: 'เสร็จสิ้น' },
            { value: 'pending', label: 'รอดำเนินการ' },
          ]}
        />

        <DashboardMainTable
          title="รายการบันทึกสรุปรายได้ประจำเดือน"
          subtitle={`กำลังแสดง ${pagedItems.length} จาก ${totalItems} รายการ`}
          icon={TbFileInvoice}
          columns={columns}
          data={pagedItems}
          pagination={{
            currentPage,
            totalItems,
            pageSize,
            onPageChange: setCurrentPage,
            onPageSizeChange: () => undefined,
          }}
          isWhiteHeader={true}
        />
      </div>
    </div>
  );
};

export default MonthlyIncomeDashboard;
