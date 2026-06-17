// ──────────────────────────────────────────────────────────────────────────────
// field-staff-view / pages / MySiteVisitTasksPage.tsx
// Menu 1 (Field Staff): รายการงานลงพื้นที่ของฉัน - Mobile-Friendly Card Layout + Desktop Responsive Data Table
// ──────────────────────────────────────────────────────────────────────────────
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TbSearch, TbMapPin, TbCalendar, TbShieldCheck,
  TbShieldExclamation, TbClipboardList, TbCircleCheck,
  TbCircleX, TbArrowRight, TbRefresh, TbBuildingStore,
} from 'react-icons/tb';
import { MOCK_TASKS } from '../../mockData';
import type { SiteVisitTask, CaseStatus } from '../../types';
import { PageTitle, SectionTitle, BodyText } from '@/components/data-display/Typography';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { formatDate } from '@/utils/format';

const MY_STAFF_ID = 'EMP001';
const PAGE_SIZE = 10;

type FilterStatus = 'all' | 'pending_visit' | 'visit_approved' | 'visit_rejected';

const STATUS_CONFIG: Record<FilterStatus, { label: string; icon: React.ReactNode; color: string; dot: string }> = {
  all:           { label: 'ทั้งหมด',   icon: <TbClipboardList size={14} />, color: 'bg-gray-100 text-gray-700 border-gray-200',     dot: 'bg-gray-400' },
  pending_visit: { label: 'รอลงพื้นที่', icon: <TbClipboardList size={14} />, color: 'bg-amber-100 text-amber-700 border-amber-200',   dot: 'bg-amber-500' },
  visit_approved:{ label: 'อนุมัติแล้ว', icon: <TbCircleCheck size={14} />,  color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  visit_rejected:{ label: 'ไม่ผ่าน',   icon: <TbCircleX size={14} />,      color: 'bg-red-100 text-red-700 border-red-200',         dot: 'bg-red-500' },
};

const CARD_STATUS_STYLE: Record<CaseStatus, string> = {
  pending_review: 'border-l-gray-300',
  pending_visit:  'border-l-amber-400',
  visit_approved: 'border-l-emerald-400',
  visit_rejected: 'border-l-red-400',
};

export default function MySiteVisitTasksPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [allTasks] = useState<SiteVisitTask[]>(() => {
    try {
      const raw = localStorage.getItem('checker:tasks');
      const saved: SiteVisitTask[] = raw ? JSON.parse(raw) : [];
      const merged = [...MOCK_TASKS, ...saved];
      const seen = new Set<number>();
      return merged.filter((t) => { if (seen.has(t.id)) return false; seen.add(t.id); return true; });
    } catch {
      return MOCK_TASKS;
    }
  });

  const myTasks = useMemo(() => allTasks.filter((t) => t.assignedTo === MY_STAFF_ID), [allTasks]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return myTasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (term) return t.requestNo.toLowerCase().includes(term) || t.customerName.toLowerCase().includes(term) || t.shopName.toLowerCase().includes(term);
      return true;
    });
  }, [myTasks, search, statusFilter]);

  const counts = useMemo(() => ({
    all: myTasks.length,
    pending_visit: myTasks.filter((t) => t.status === 'pending_visit').length,
    visit_approved: myTasks.filter((t) => t.status === 'visit_approved').length,
    visit_rejected: myTasks.filter((t) => t.status === 'visit_rejected').length,
  }), [myTasks]);

  const handleStartVisit = (task: SiteVisitTask) => navigate('/sales/checker-site-visit/submit', { state: { task } });

  const handleSelect = (item: SiteVisitTask) => {
    if (item.status === 'pending_visit') {
      handleStartVisit(item);
    }
  };

  const handleSearch = (v: string) => {
    setSearch(v);
    setCurrentPage(1);
  };

  const handleStatusFilter = (v: FilterStatus) => {
    setStatusFilter(v);
    setCurrentPage(1);
  };

  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  // ── Table columns ────────────────────────────────────────────────────────────
  const columns = [
    {
      header: 'เลขที่คำขอ',
      key: 'requestNo',
      width: '12%',
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs font-medium text-primary-600">
          {item.requestNo}
        </BodyText>
      ),
    },
    {
      header: 'วันที่มอบหมาย',
      key: 'assignedDate',
      width: '12%',
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs text-gray-600">
          {formatDate(item.assignedDate)}
        </BodyText>
      ),
    },
    {
      header: 'ชื่อลูกค้า / ร้านค้า',
      key: 'customerName',
      width: '24%',
      render: (item: SiteVisitTask) => (
        <div className="min-w-0">
          <SectionTitle as="p" className="text-xs text-gray-900 truncate">{item.customerName}</SectionTitle>
          <BodyText as="p" className="text-[11px] text-gray-400 truncate">{item.shopName}</BodyText>
        </div>
      ),
    },
    {
      header: 'ประเภท',
      key: 'productType',
      width: '14%',
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs text-gray-600 leading-snug">{item.productType}</BodyText>
      ),
    },
    {
      header: 'วงเงิน',
      key: 'requestAmount',
      align: 'right' as const,
      width: '10%',
      render: (item: SiteVisitTask) => (
        <BodyText as="span" className="text-xs font-medium text-emerald-600 tabular-nums">
          ฿{item.requestAmount.toLocaleString()}
        </BodyText>
      ),
    },
    {
      header: 'ความเสี่ยง',
      key: 'riskLevel',
      width: '12%',
      render: (item: SiteVisitTask) => {
        const isHigh = item.riskLevel === 'high';
        return (
          <span className={`inline-flex items-center gap-1 text-[10px] font-normal px-2 py-0.5 rounded-full border ${isHigh ? 'bg-red-50 text-red-600 border-red-200' : 'bg-yellow-50 text-yellow-600 border-yellow-200'}`}>
            {isHigh ? <TbShieldExclamation size={12} /> : <TbShieldCheck size={12} />}
            {isHigh ? 'ความเสี่ยงสูง' : 'ความเสี่ยงต่ำ'}
          </span>
        );
      },
    },
    {
      header: 'สถานะ',
      key: 'status',
      width: '10%',
      render: (item: SiteVisitTask) => {
        const cfg = STATUS_CONFIG[item.status as FilterStatus] ?? STATUS_CONFIG.all;
        return (
          <span className={`inline-flex items-center gap-1 text-[10px] font-normal px-2 py-0.5 rounded-full border ${cfg.color}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </span>
        );
      },
    },
    {
      header: 'ดำเนินการ',
      key: 'action',
      align: 'center' as const,
      width: '6%',
      render: (item: SiteVisitTask) => {
        const isDone = item.status === 'visit_approved' || item.status === 'visit_rejected';
        if (isDone) {
          return (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-normal ${item.status === 'visit_approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-150' : 'bg-red-50 text-red-600 border border-red-150'}`}>
              เสร็จสิ้น
            </span>
          );
        }
        return (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleStartVisit(item); }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary-50 border border-primary-200 text-xs font-normal text-primary-600 hover:bg-primary-100 transition-all active:scale-95"
          >
            ลงพื้นที่
            <TbArrowRight size={13} />
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8 bg-white min-h-full">
      {/* ── Header ── */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 bg-primary-50 rounded-xl border border-primary-100 text-primary-600">
              <TbMapPin size={20} />
            </div>
            {/* PageTitle default font-bold — thinner than previous font-black */}
            <PageTitle as="h1" className="text-xl text-gray-900">
              งานลงพื้นที่ของฉัน
            </PageTitle>
          </div>
          <BodyText as="p" className="text-sm text-gray-500">
            รายการงานลงพื้นที่ที่ได้รับมอบหมาย — สำหรับพนักงาน:{' '}
            <BodyText as="strong" className="text-gray-700 font-medium">{MY_STAFF_ID}</BodyText>
          </BodyText>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-normal text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition-all active:scale-95"
        >
          <TbRefresh className="h-4 w-4" />
          รีเฟรช
        </button>
      </header>

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          icon={<TbClipboardList size={20} />}
          title="งานทั้งหมด"
          value={`${counts.all} รายการ`}
          trend="งานที่ได้รับมอบหมายทั้งหมด"
          trendUp={true}
        />
        <MetricCard
          icon={<TbMapPin size={20} />}
          title="รอลงพื้นที่"
          value={`${counts.pending_visit} รายการ`}
          trend="รอพนักงานลงพื้นที่ตรวจสอบ"
          trendUp={false}
        />
        <MetricCard
          icon={<TbCircleCheck size={20} />}
          title="อนุมัติแล้ว"
          value={`${counts.visit_approved} รายการ`}
          trend="ลงพื้นที่เรียบร้อย - อนุมัติ"
          trendUp={true}
        />
        <MetricCard
          icon={<TbCircleX size={20} />}
          title="ไม่ผ่าน"
          value={`${counts.visit_rejected} รายการ`}
          trend="ลงพื้นที่เรียบร้อย - ไม่ผ่าน"
          trendUp={false}
        />
      </div>

      {/* ── Filter Bar ── */}
      <div className="flex flex-wrap items-center gap-2 justify-between">
        {/* Left: filter pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {(Object.keys(STATUS_CONFIG) as FilterStatus[]).map((key) => {
            const cfg = STATUS_CONFIG[key];
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleStatusFilter(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-normal transition-all active:scale-95
                  ${active ? `${cfg.color} shadow-sm` : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}
              >
                {cfg.icon}
                {cfg.label}
                <span className={`ml-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-medium
                  ${active ? 'bg-white/60' : 'bg-gray-100'}`}>
                  {counts[key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: result count + search */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <BodyText as="span" className="text-xs text-gray-400 whitespace-nowrap">
            {filtered.length} รายการ
          </BodyText>
          <div className="relative w-full sm:w-64">
            <TbSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="ค้นหาเลขที่ / ลูกค้า / ร้านค้า..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 outline-none text-xs font-normal transition-all shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* ── Desktop Table (md+) ── */}
      <div className="hidden md:block">
        <DashboardMainTable<SiteVisitTask>
          title="งานลงพื้นที่ของฉัน"
          subtitle={`แสดงผล ${paginated.length} จาก ${filtered.length} รายการ`}
          icon={TbMapPin}
          isWhiteHeader={true}
          data={paginated}
          columns={columns}
          onRowClick={handleSelect}
          emptyMessage="ไม่มีรายการงานลงพื้นที่"
          pagination={{
            currentPage,
            totalItems: filtered.length,
            pageSize: PAGE_SIZE,
            onPageChange: setCurrentPage,
            onPageSizeChange: () => {},
            pageSizeOptions: [PAGE_SIZE],
          }}
        />
      </div>

      {/* ── Mobile Cards (< md) ── */}
      <div className="block md:hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-200">
            <TbClipboardList size={48} className="mb-3 opacity-40" />
            <BodyText as="p" className="text-base">ไม่มีรายการ</BodyText>
            <BodyText as="p" className="text-sm text-gray-400">ไม่พบงานที่ตรงกับเงื่อนไขที่เลือก</BodyText>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {paginated.map((task) => (
                <TaskCard key={task.id} task={task} onStart={handleStartVisit} />
              ))}
            </div>

            {/* Mobile Pagination */}
            <div className="flex items-center justify-between mt-5 px-1">
              <BodyText as="span" className="text-xs text-gray-400">
                หน้า {currentPage} / {Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))}
              </BodyText>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-normal text-gray-600
                             hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  ← ก่อนหน้า
                </button>
                <button
                  type="button"
                  disabled={currentPage >= Math.ceil(filtered.length / PAGE_SIZE)}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-normal text-gray-600
                             hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  ถัดไป →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Task Card Component ───────────────────────────────────────────────────────
function TaskCard({ task, onStart }: { task: SiteVisitTask; onStart: (task: SiteVisitTask) => void }) {
  const isDone = task.status === 'visit_approved' || task.status === 'visit_rejected';
  const riskCfg = task.riskLevel === 'high'
    ? { icon: <TbShieldExclamation size={14} />, cls: 'bg-red-50 text-red-600 border-red-200', label: 'ความเสี่ยงสูง' }
    : { icon: <TbShieldCheck size={14} />, cls: 'bg-yellow-50 text-yellow-600 border-yellow-200', label: 'ความเสี่ยงต่ำ' };

  const statusCfg = STATUS_CONFIG[task.status as FilterStatus] ?? STATUS_CONFIG.all;

  return (
    <div className={`bg-white rounded-2xl border-2 border-l-4 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${CARD_STATUS_STYLE[task.status as CaseStatus]}`}>
      <div className="p-4 sm:p-5">
        {/* Top Row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <BodyText as="span" className="text-xs font-medium text-primary-600 bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-md">
              {task.requestNo}
            </BodyText>
            {/* Risk Badge */}
            <span className={`inline-flex items-center gap-1 text-[10px] font-normal px-2 py-0.5 rounded-full border ${riskCfg.cls}`}>
              {riskCfg.icon}
              {riskCfg.label}
            </span>
            {/* Status Badge */}
            <span className={`inline-flex items-center gap-1 text-[10px] font-normal px-2 py-0.5 rounded-full border ${statusCfg.color}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${statusCfg.dot}`} />
              {statusCfg.label}
            </span>
          </div>
          <BodyText as="span" className="flex-shrink-0 flex items-center gap-1 text-xs text-gray-400">
            <TbCalendar size={12} />
            {formatDate(task.assignedDate)}
          </BodyText>
        </div>

        {/* Customer Info */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600">
            <TbBuildingStore size={20} />
          </div>
          <div className="flex-1 min-w-0">
            {/* SectionTitle default font-semibold — thinner than font-bold */}
            <SectionTitle as="p" className="text-base text-gray-900 truncate">
              {task.customerName}
            </SectionTitle>
            <BodyText as="p" className="text-xs text-gray-500 truncate">{task.shopName}</BodyText>
          </div>
        </div>

        {/* Address */}
        <div className="mt-3 flex items-start gap-2 text-xs text-gray-500">
          <TbMapPin size={14} className="flex-shrink-0 mt-0.5 text-gray-400" />
          <BodyText as="p" className="text-xs text-gray-500 leading-relaxed line-clamp-2">{task.address}</BodyText>
        </div>

        {/* Coords */}
        {task.lat && task.lng && (
          <a
            href={`https://maps.google.com/?q=${task.lat},${task.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-1 inline-flex items-center gap-1 text-[11px] text-primary-500 hover:underline"
          >
            📍 {task.lat.toFixed(4)}, {task.lng.toFixed(4)} — เปิดใน Maps
          </a>
        )}

        {/* Amount */}
        <div className="mt-3 flex items-center gap-3">
          <BodyText as="span" className="font-medium text-sm text-emerald-600">
            ฿{task.requestAmount.toLocaleString()}
          </BodyText>
          <BodyText as="span" className="text-xs text-gray-300">|</BodyText>
          <BodyText as="span" className="text-xs text-gray-500">{task.productType}</BodyText>
        </div>

        {/* Action Button */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          {isDone ? (
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-normal ${task.status === 'visit_approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
              {task.status === 'visit_approved' ? <TbCircleCheck size={16} /> : <TbCircleX size={16} />}
              {task.status === 'visit_approved' ? 'ลงพื้นที่สำเร็จ – อนุมัติ' : 'ลงพื้นที่สำเร็จ – ไม่ผ่าน'}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onStart(task)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500 text-sm font-normal text-white shadow-md shadow-primary-200/60 hover:bg-primary-600 active:scale-[0.98] transition-all"
            >
              <TbMapPin size={16} />
              เริ่มบันทึกผลการลงพื้นที่
              <TbArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
