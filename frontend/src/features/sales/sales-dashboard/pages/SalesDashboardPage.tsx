import { PageTitle, SectionTitle } from '@/components';
import { TbDashboard, TbRefresh } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { DashboardMainTable, StatusBadge } from '@/components/data-display';
import { formatDate } from '@/features/stock/utils/formatDate';
import { usePagination } from '@/shared';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { DashboardMetrics } from '@/components/dashboard/DashboardMetrics';
import { CaseRowActions } from '@/components/dashboard/CaseRowActions';
import { OpenForSaleBadge } from '@/components/dashboard/OpenForSaleBadge';
import { SourceBadge } from '@/components/dashboard/SourceBadge';
import { useSalesDashboardStore } from '../store';
import { useSalesDashboard } from '../hooks/useSalesDashboard';
import type { SalesDashboardCase } from '../types';
import { getSalesDashboardColumns } from '../utils/columns';

const SalesDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();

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
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <PageTitle className="text-2xl font-bold text-gray-900">รวมเคสการขายทั้งหมด</PageTitle>
            <span className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-bold">Sales Dashboard</span>
          </div>
          <p className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองเคสขายสด, จอง, สินเชื่อ และสถานะการเปิดขาย</p>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรชข้อมูล
          </button>
        </div>
      </header>

      <section aria-labelledby="sales-dashboard-summary-heading" className="space-y-4">
        <SectionTitle id="sales-dashboard-summary-heading" className="sr-only">Sales dashboard summary</SectionTitle>
        <div aria-live="polite" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {/* Using the new DashboardMetrics component */}
          <DashboardMetrics role="branch" data={{
            todaySales: summary.opened * 125000, // mock sales today
            pendingTasks: summary.booking || 0, // tasks waiting
            targetProgress: 75,
            totalRevenue: summary.total * 85000,
            growth: 5
          }} />
        </div>
      </section>

      <div className="flex flex-col gap-4">
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onReset={resetFilters}
        />

        <div className="w-full">
          <section aria-labelledby="sales-dashboard-table-heading">
            <SectionTitle id="sales-dashboard-table-heading" className="sr-only">Sales dashboard table</SectionTitle>
            <DashboardMainTable
            title="รายการเคสขาย"
            subtitle="กรองและดูรายละเอียดเคสทั้งหมดในแถวเดียว"
            icon={TbDashboard}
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
