import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { TbDashboard, TbRefresh } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { DashboardMainTable } from '@/components/data-display';
import { usePagination } from '@/components/pagination';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { DashboardMetrics } from '@/components/dashboard/DashboardMetrics';
import { useSalesDashboardStore } from '@/regionAPI/sl/pageHooks/sales-dashboard/store';
import { useSalesDashboard } from '@/regionAPI/sl/pageHooks/sales-dashboard/hooks/useSalesDashboard';
import type { SalesDashboardCase } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';
import { getSalesDashboardColumns } from '@/regionAPI/sl/pageHooks/sales-dashboard/utils/columns';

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

  const handleEdit = (_item: SalesDashboardCase) => {
    navigate('/sales/order');
  };

  const handleCancel = async (item: SalesDashboardCase) => {
    await cancelCase(item.id);
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* 1. Header & Summary Cards */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
          <div>
            <SectionTitle as="h1" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <BodyText as="span" className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                <TbDashboard size={22} />
              </BodyText>
              รวมเคสการขายทั้งหมด
            </SectionTitle>
            <BodyText as="p" className="text-sm font-medium text-slate-500 mt-1">
              ตรวจสอบและกรองเคสขายสด, จอง, สินเชื่อ และสถานะการเปิดขาย
            </BodyText>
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
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <DashboardMetrics role="branch" data={{
            todaySales: summary.opened * 125000,
            pendingTasks: summary.booking || 0, // tasks waiting
            targetProgress: 75,
            totalRevenue: summary.total * 85000,
            growth: 5
          }} />
        </div>
      </div>

      {/* 2. Main Table & Filters */}
      <div className="flex flex-col gap-3">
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
              isWhiteHeader={true}
            />
          </section>
        </div>
      </div>
    </div>
  );
};

export default SalesDashboardPage;
