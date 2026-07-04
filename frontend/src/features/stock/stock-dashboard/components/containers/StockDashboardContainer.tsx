import { TbBuildingWarehouse, TbRefresh } from 'react-icons/tb';
import { DashboardMainTable } from '@/components/data-display';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { usePagination } from '@/components/pagination';
import {
  getStockDashboardColumns,
  useStStockDashboard,
} from '@/regionAPI/st/st_stock_dashboard';
import { StockDashboardMetrics } from '../StockDashboardMetrics';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const stockDocumentOptions = ['รับเข้าสต็อก', 'โอนย้ายสต็อก', 'แจ้งซ่อม/ต้นทุน', 'เรียกคืนรถ'];

export default function StockDashboardContainer() {
  const { cases, filters, updateFilters, resetFilters, dashboardData, refresh } = useStStockDashboard();

  const pageSize = 10;
  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: cases,
    pageSize,
    resetDeps: [cases],
  });

  const columns = getStockDashboardColumns();

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
          <div>
            <SectionTitle as="h1" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <BodyText as="span" className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                <TbBuildingWarehouse size={22} />
              </BodyText>
              แดชบอร์ดบริหารสต็อกสินค้า
            </SectionTitle>
            <BodyText as="p" className="text-sm font-medium text-slate-500 mt-1">
              ตรวจสอบสถานะรถรับเข้า โอนย้าย ส่งซ่อม และเรียกคืนได้ในหน้าเดียว
            </BodyText>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรชข้อมูล
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <StockDashboardMetrics data={dashboardData} />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <FilterPanel
          filters={filters as Parameters<typeof FilterPanel>[0]['filters']}
          onChange={updateFilters}
          onReset={resetFilters}
          hideSource
          hideOpenForSale
          customDocumentOptions={['all', ...stockDocumentOptions]}
        />
        <DashboardMainTable
          title="รายการความเคลื่อนไหวสต็อกล่าสุด"
          subtitle={`กำลังแสดงผล ${pagedItems.length} จาก ${totalItems} รายการ`}
          icon={TbBuildingWarehouse}
          columns={columns}
          data={pagedItems}
          pagination={{
            currentPage,
            totalItems,
            pageSize,
            onPageChange: setCurrentPage,
            onPageSizeChange: () => undefined,
          }}
          isWhiteHeader
        />
      </div>
    </div>
  );
}
