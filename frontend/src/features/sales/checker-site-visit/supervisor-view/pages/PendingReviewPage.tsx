// ──────────────────────────────────────────────────────────────────────────────
// supervisor-view / pages / PendingReviewPage.tsx
// Menu 1 (Supervisor): รายการคำขอรอตรวจสอบ
// - Desktop: Responsive Data Table via DashboardMainTable + pagination (10/page)
// - Mobile: Compact Card layout (auto-switch via hidden/block)
// - Filters: branch dropdown, sort (date/amount), search bar
// ──────────────────────────────────────────────────────────────────────────────
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TbClipboardList, TbAlertCircle,
  TbArrowRight, TbRefresh, TbMapPin, TbArrowsSort,
} from 'react-icons/tb';
import type { ProductSalesRequest } from '../../types';
import { PageTitle, SectionTitle, BodyText } from '@/components/data-display/Typography';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { formatDate } from '@/utils/format';
import { useProductRequests } from '../../hooks';
import { RequestMobileCard, FilterDropdown } from '../components';

// ─── Constants ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 10;

const BRANCHES = [
  'ทั้งหมด',
  'สาขากรุงเทพ (BKK001)',
  'สาขาเชียงใหม่ (CNX001)',
  'สาขาภูเก็ต (HKT001)',
  'สาขาขอนแก่น (KKN001)',
];

type SortKey = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'date_desc',   label: 'วันที่ (ล่าสุด)' },
  { value: 'date_asc',    label: 'วันที่ (เก่าสุด)' },
  { value: 'amount_desc', label: 'วงเงิน (มาก → น้อย)' },
  { value: 'amount_asc',  label: 'วงเงิน (น้อย → มาก)' },
];

// ─── Page Component ───────────────────────────────────────────────────────────
export default function PendingReviewPage() {
  const navigate = useNavigate();
  const { requests, pendingRequests, refreshRequests } = useProductRequests();

  // ── Filter & Sort state ─────────────────────────────────────────────────────
  const [search, setSearch]     = useState('');
  const [branch, setBranch]     = useState('ทั้งหมด');
  const [sort, setSort]         = useState<SortKey>('date_desc');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    let list = pendingRequests.filter((r) => {
      if (branch !== 'ทั้งหมด' && r.branch !== branch) return false;
      if (term) {
        return (
          r.requestNo.toLowerCase().includes(term) ||
          r.customerName.toLowerCase().includes(term) ||
          r.shopName.toLowerCase().includes(term) ||
          r.phone.includes(term)
        );
      }
      return true;
    });
    // Sort
    list = [...list].sort((a, b) => {
      if (sort === 'date_desc')   return new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime();
      if (sort === 'date_asc')    return new Date(a.requestDate).getTime() - new Date(b.requestDate).getTime();
      if (sort === 'amount_desc') return b.DownPayment - a.DownPayment;
      if (sort === 'amount_asc')  return a.DownPayment - b.DownPayment;
      return 0;
    });
    return list;
  }, [pendingRequests, search, branch, sort]);

  // Reset to page 1 whenever filter changes
  const handleSearch  = (v: string)  => { setSearch(v);  setCurrentPage(1); };
  const handleBranch  = (v: string)  => { setBranch(v);  setCurrentPage(1); };
  const handleSort    = (v: SortKey) => { setSort(v);    setCurrentPage(1); };

  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  const handleSelect = (item: ProductSalesRequest) =>
    navigate('/sales/checker-site-visit/risk-assessment', { state: { request: item } });

  // ── Table columns ────────────────────────────────────────────────────────────
  const columns = [
    {
      header: 'เลขที่คำขอ',
      key: 'requestNo',
      width: '12%',
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs font-medium text-primary-600">
          {item.requestNo}
        </BodyText>
      ),
    },
    {
      header: 'วันที่ยื่น',
      key: 'requestDate',
      width: '9%',
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-600">
          {formatDate(item.requestDate)}
        </BodyText>
      ),
    },
    {
      header: 'ชื่อลูกค้า / ร้านค้า',
      key: 'customerName',
      width: '18%',
      render: (item: ProductSalesRequest) => (
        <div className="min-w-0">
          <SectionTitle as="p" className="text-xs text-gray-900 truncate">{item.customerName}</SectionTitle>
          <BodyText as="p" className="text-[11px] text-gray-400 truncate">{item.shopName}</BodyText>
        </div>
      ),
    },
    {
      header: 'เบอร์โทร',
      key: 'phone',
      width: '10%',
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-600">{item.phone}</BodyText>
      ),
    },
    {
      header: 'ประเภท',
      key: 'productType',
      width: '12%',
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-600 leading-snug">{item.productType}</BodyText>
      ),
    },
    {
      header: 'เงินดาวน์',
      key: 'DownPayment',
      align: 'right' as const,
      width: '10%',
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs font-medium text-emerald-600 tabular-nums">
          ฿{item.DownPayment.toLocaleString()}
        </BodyText>
      ),
    },
    {
      header: 'สาขา',
      key: 'branch',
      width: '10%',
      render: (item: ProductSalesRequest) => (
        <BodyText as="span" className="text-xs text-gray-500">{item.branch}</BodyText>
      ),
    },
    {
      header: 'สถานะ',
      key: 'status',
      width: '11%',
      render: (item: ProductSalesRequest) => {
        let label = item.status as string;
        let colorClass = 'bg-gray-50 text-gray-600 border-gray-200';
        
        if (item.status === 'pending_review') {
          label = 'รอตรวจสอบ';
          colorClass = 'bg-amber-50 text-amber-600 border-amber-200';
        } else if (item.status === 'pending_visit') {
          label = 'รอลงพื้นที่';
          colorClass = 'bg-blue-50 text-blue-600 border-blue-200';
        } else if (item.status === 'visit_approved') {
          label = 'ลงพื้นที่ (อนุมัติ)';
          colorClass = 'bg-emerald-50 text-emerald-600 border-emerald-200';
        } else if (item.status === 'visit_rejected') {
          label = 'ลงพื้นที่ (ไม่ผ่าน)';
          colorClass = 'bg-red-50 text-red-600 border-red-200';
        }
        
        return (
          <span className={`px-2 py-1 text-[10px] rounded-full border whitespace-nowrap ${colorClass}`}>
            {label}
          </span>
        );
      },
    },
    {
      header: 'ดำเนินการ',
      key: 'action',
      align: 'center' as const,
      width: '9%',
      render: (item: ProductSalesRequest) => (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); handleSelect(item); }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-50 border border-primary-200
                     text-xs font-normal text-primary-600 hover:bg-primary-100 transition-all active:scale-95"
        >
          ประเมิน
          <TbArrowRight size={13} />
        </button>
      ),
    },
  ];

  // ── Branch options for dropdown ───────────────────────────────────────────
  const branchOptions = BRANCHES.map((b) => ({ value: b, label: b }));
  const sortOptions   = SORT_OPTIONS;

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8 bg-white min-h-full">

      {/* ── Page Header ── */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 bg-amber-50 rounded-xl border border-amber-100 text-amber-600">
              <TbClipboardList size={20} />
            </div>
            <PageTitle as="h1" className="text-xl text-gray-900">คำขอรอตรวจสอบ</PageTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs">
              Pending Review
            </BodyText>
          </div>
          <BodyText as="p" className="text-sm text-gray-500">
            รายการใบคำขอที่ยื่นเข้ามาใหม่ รอการตรวจสอบและประเมินความเสี่ยง
          </BodyText>
        </div>
        <button
          type="button"
          onClick={() => refreshRequests()}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2
                     text-sm font-normal text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all active:scale-95"
        >
          <TbRefresh size={15} />
          รีเฟรช
        </button>
      </header>

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          icon={<TbClipboardList size={20} />}
          title="รอตรวจสอบ"
          value={`${requests.filter((r) => r.status === 'pending_review').length} รายการ`}
          trend="คำขอใหม่ที่ยังไม่ได้ประเมิน"
          trendUp={false}
        />
        <MetricCard
          icon={<TbAlertCircle size={20} />}
          title="รอลงพื้นที่"
          value={`${requests.filter((r) => r.status === 'pending_visit').length} รายการ`}
          trend="มอบหมายงานแล้ว"
          trendUp={true}
        />
        <MetricCard
          icon={<TbClipboardList size={20} />}
          title="อนุมัติ"
          value={`${requests.filter((r) => r.status === 'visit_approved').length} รายการ`}
          trend="ลงพื้นที่สำเร็จ - อนุมัติ"
          trendUp={true}
        />
        <MetricCard
          icon={<TbAlertCircle size={20} />}
          title="ไม่ผ่าน"
          value={`${requests.filter((r) => r.status === 'visit_rejected').length} รายการ`}
          trend="ลงพื้นที่สำเร็จ - ไม่ผ่าน"
          trendUp={false}
        />
      </div>

      {/* ── Filter Bar ── */}
      <div className="flex flex-wrap items-center gap-2 justify-between">
        {/* Left: filter dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown<string>
            value={branch}
            options={branchOptions}
            onChange={handleBranch}
            icon={<TbMapPin size={13} />}
          />
          <FilterDropdown<SortKey>
            value={sort}
            options={sortOptions}
            onChange={handleSort}
            icon={<TbArrowsSort size={13} />}
          />
          {(branch !== 'ทั้งหมด' || sort !== 'date_desc') && (
            <button
              type="button"
              onClick={() => { setBranch('ทั้งหมด'); setSort('date_desc'); setCurrentPage(1); }}
              className="text-xs font-normal text-gray-400 hover:text-gray-700 underline transition-colors"
            >
              รีเซ็ตตัวกรอง
            </button>
          )}
        </div>

        {/* Right: result count + search */}
        <div className="flex items-center gap-3">
          <BodyText as="span" className="text-xs text-gray-400 whitespace-nowrap">
            {filtered.length} รายการ
          </BodyText>
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="ค้นหาเลขที่ / ลูกค้า / ร้านค้า..."
              className="w-56 sm:w-64 pl-3 pr-3 py-2 rounded-xl border border-gray-200
                         focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10
                         outline-none text-xs font-normal transition-all"
            />
          </div>
        </div>
      </div>

      {/* ── Desktop Table (md+) ── */}
      <div className="hidden md:block">
        <DashboardMainTable<ProductSalesRequest>
          title="รายการคำขอรอตรวจสอบ"
          subtitle={`แสดงผล ${paginated.length} จาก ${filtered.length} รายการ`}
          icon={TbClipboardList}
          isWhiteHeader={true}
          data={paginated}
          columns={columns}
          onRowClick={handleSelect}
          emptyMessage="ไม่มีคำขอรอตรวจสอบ"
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
          <div className="flex flex-col items-center justify-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-200">
            <TbClipboardList size={40} className="mb-3 opacity-40" />
            <BodyText as="p" className="text-sm">ไม่มีคำขอรอตรวจสอบ</BodyText>
          </div>
        ) : (
          <>
            <div className="space-y-2.5">
              {paginated.map((item) => (
                <RequestMobileCard key={item.id} item={item} onSelect={handleSelect} />
              ))}
            </div>

            {/* Mobile Pagination */}
            <div className="flex items-center justify-between mt-4 px-1">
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
