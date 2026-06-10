import { TbDashboard, TbRefresh, TbChevronLeft, TbChevronRight } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { DashboardMainTable, StatusBadge } from '@/components/data-display';
import { SummaryCard } from '@/components/data-display';
import { formatDate } from '@/features/stock/utils/formatDate';
import { usePagination } from '@/shared';
import { useState } from 'react';
import { FilterPanel } from '../components/FilterPanel';
import { CaseRowActions } from '../components/CaseRowActions';
import { OpenForSaleBadge } from '../components/OpenForSaleBadge';
import { SourceBadge } from '../components/SourceBadge';
import { useSalesDashboardStore } from '../store';
import { useSalesDashboard } from '../hooks/useSalesDashboard';
import type { SalesDashboardCase } from '../types';
import { getSalesDashboardColumns } from '../utils/columns';

const SalesDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const [filtersOpen, setFiltersOpen] = useState(true);
  const FilterToggleIcon = ({ size = 22 }: { size?: number }) => (
    <button
      type="button"
      onClick={() => setFiltersOpen((prev) => !prev)}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
      aria-label={filtersOpen ? 'ปิดแผงตัวกรอง' : 'เปิดแผงตัวกรอง'}
    >
      {filtersOpen ? <TbChevronLeft size={size} /> : <TbChevronRight size={size} />}
    </button>
  );

  const {
    cases,
    loading,
    error,
    summary,
    refresh,
    cancelCase,
  } = useSalesDashboard();
  const pageSize = 10;

  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: cases,
    pageSize,
    resetDeps: [cases],
  });

  const handleEdit = (item: SalesDashboardCase) => {
    navigate('/sales/order');
  };

  const handleCancel = async (item: SalesDashboardCase) => {
    await cancelCase(item.id);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-orange-600">Sales Dashboard</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-950">รวมเคสการขายทั้งหมด</h1>
          <p className="mt-2 text-sm text-gray-500">ตรวจสอบและกรองเคสขายสด, จอง, สินเชื่อ และสถานะการเปิดขายในหน้าเดียว</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-label="Refresh sales dashboard data"
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200 transition hover:bg-gray-50"
          >
            <TbRefresh className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </header>

      <section aria-labelledby="sales-dashboard-summary-heading" className="space-y-6">
        <h2 id="sales-dashboard-summary-heading" className="sr-only">Sales dashboard summary</h2>
        <div aria-live="polite" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="เคสที่พบ" value={summary.total} unit="รายการ" color="orange" icon={TbDashboard} />
          <SummaryCard label="เปิดขายแล้ว" value={summary.opened} unit="รายการ" color="emerald" icon={TbDashboard} />
          <SummaryCard label="ยกเลิก" value={summary.cancelled} unit="รายการ" color="red" icon={TbDashboard} />
          <SummaryCard label="มาจากการจอง" value={summary.booking} unit="รายการ" color="blue" icon={TbDashboard} />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[auto_minmax(0,1fr)] items-start">
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onReset={resetFilters}
          isOpen={filtersOpen}
        />

        <div className="space-y-6">
          <section aria-labelledby="sales-dashboard-table-heading">
            <h2 id="sales-dashboard-table-heading" className="sr-only">Sales dashboard table</h2>
            <DashboardMainTable
            title="รายการเคสขาย"
            subtitle="กรองและดูรายละเอียดเคสทั้งหมดในแถวเดียว"
            icon={FilterToggleIcon}
            loading={loading}
            error={error}
            data={pagedItems}
            pagination={{
              currentPage,
              totalItems,
              pageSize,
              onPageChange: setCurrentPage,
              onPageSizeChange: () => undefined,
            }}
            columns={getSalesDashboardColumns(handleEdit, handleCancel)}
          />
            </section>
        </div>
      </div>
    </div>
  );
};

export default SalesDashboardPage;
