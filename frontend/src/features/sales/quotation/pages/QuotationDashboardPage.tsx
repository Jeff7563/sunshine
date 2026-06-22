import { TbDashboard, TbFileText, TbCheck, TbX, TbClock } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { formatDate } from '@/features/stock/utils/formatDate';
import { usePagination } from '@/shared';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { CaseRowActions } from '@/components/dashboard/CaseRowActions';
import { useSalesDashboardStore } from '../../sales-dashboard/store';
import { useSalesDashboard } from '../../sales-dashboard/hooks/useSalesDashboard';
import { SalesSubDashboardTemplate } from '../../components/SalesSubDashboardTemplate';
import type { SalesDashboardCase } from '../../sales-dashboard/types';
import { useMemo } from 'react';
import { getSalesDashboardColumns } from '../../sales-dashboard/utils/columns';

const QuotationDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const { cases: quotationCases, loading, error, refresh, cancelCase } = useSalesDashboard(
    (c) => c.documentType.includes('เสนอราคา') || c.documentType.includes('ประเมิน')
  );
  const pageSize = 10;

  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: quotationCases,
    pageSize,
    resetDeps: [quotationCases],
  });

  const handleEdit = (item: SalesDashboardCase) => {
    navigate('/sales/quotation');
  };

  const handleCancel = async (item: SalesDashboardCase) => {
    await cancelCase(item.id);
  };

  const summary = {
    total: quotationCases.length,
    converted: quotationCases.filter(c => c.status === 'active').length,
    pending: quotationCases.filter(c => c.status === 'pending').length,
    expired: quotationCases.filter(c => c.status === 'cancelled').length,
  };

  const summaryCards = [
    <div
      key="1"
      onClick={() => setFilters({ status: 'all' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'all' || !filters.status
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbFileText size={20} />}
        title="ใบเสนอราคาทั้งหมด"
        value={`${summary.total} รายการ`}
        trend="ใบเสนอราคาและประเมินราคาทั้งหมด"
        trendUp={true}
      />
    </div>,
    <div
      key="2"
      onClick={() => setFilters({ status: 'pending' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'pending'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbClock size={20} />}
        title="รอตัดสินใจ"
        value={`${summary.pending} รายการ`}
        trend="อยู่ระหว่างการพิจารณา"
        trendUp={true}
      />
    </div>,
    <div
      key="3"
      onClick={() => setFilters({ status: 'active' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'active'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbCheck size={20} />}
        title="ปิดการขายได้"
        value={`${summary.converted} รายการ`}
        trend="เปลี่ยนสถานะเป็นเปิดขายเรียบร้อย"
        trendUp={true}
      />
    </div>,
    <div
      key="4"
      onClick={() => setFilters({ status: 'cancelled' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'cancelled'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbX size={20} />}
        title="หมดอายุ / ยกเลิก"
        value={`${summary.expired} รายการ`}
        trend="รายการไม่สำเร็จ"
        trendUp={false}
      />
    </div>,
  ];

  const filterPanel = (
    <FilterPanel
      filters={filters}
      onChange={setFilters}
      onReset={resetFilters}
      isOpen={true}
      hideOpenForSale={true}
      hideSource={true}
      customDocumentOptions={['all', 'ใบเสนอราคา', 'ใบประเมินราคา']}
      customStatusOptions={[
        { value: 'all', label: 'ทั้งหมด' },
        { value: 'pending', label: 'รอตัดสินใจ' },
        { value: 'active', label: 'ปิดการขายได้' },
        { value: 'cancelled', label: 'หมดอายุ / ยกเลิก' }
      ]}
    />
  );

  return (
    <SalesSubDashboardTemplate
      title="รวมใบเสนอราคาทั้งหมด"
      subtitle="ตรวจสอบและกรองสถานะใบเสนอราคาและใบประเมินราคารถ"
      categoryLabel="Quotation Dashboard"
      onRefresh={refresh}
      summaryCards={summaryCards}
      filterPanel={filterPanel}
    >
      <DashboardMainTable
        title="รายการใบเสนอราคา"
        subtitle="ประวัติการเสนอราคาทั้งหมด"
        icon={TbFileText}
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
    </SalesSubDashboardTemplate>
  );
};

export default QuotationDashboardPage;
