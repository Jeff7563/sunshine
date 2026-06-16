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

const RequestsDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const { cases, loading, error, refresh, cancelCase } = useSalesDashboard(
    (item) => ['ขอสินเชื่อ', 'ขอเช่าซื้อ', 'ขอขายสด', 'ขอขายไฟแนนซ์'].includes(item.documentType || '')
  );
  const pageSize = 10;

  // Filter only Request types
  const requestCases = useMemo(() => {
    // In a real app, you'd filter by an exact enum or API query. 
    // Here we simulate filtering for demonstration.
    return cases.filter(c => 
      c.documentType.includes('คำขอ') || 
      c.documentType.includes('สินเชื่อ') || 
      c.source === 'loan-application'
    );
  }, [cases]);

  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: requestCases,
    pageSize,
    resetDeps: [requestCases],
  });

  const handleEdit = (item: SalesDashboardCase) => {
    // Navigate to specific request form based on type
    navigate('/sales/installment/credit-request');
  };

  const handleCancel = async (item: SalesDashboardCase) => {
    await cancelCase(item.id);
  };

  const summary = {
    total: requestCases.length,
    approved: requestCases.filter(c => c.status === 'active').length,
    pending: requestCases.filter(c => c.status === 'pending').length,
    rejected: requestCases.filter(c => c.status === 'cancelled').length,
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
        title="ใบคำขอทั้งหมด"
        value={`${summary.total} รายการ`}
        trend="ใบคำขอฝ่ายขายทั้งหมด"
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
        title="รอพิจารณา"
        value={`${summary.pending} รายการ`}
        trend="อยู่ระหว่างตรวจสอบข้อมูล"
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
        title="อนุมัติแล้ว"
        value={`${summary.approved} รายการ`}
        trend="คำขอได้รับการยอมรับแล้ว"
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
        title="ไม่อนุมัติ / ยกเลิก"
        value={`${summary.rejected} รายการ`}
        trend="คำขอที่ถูกปฏิเสธ"
        trendUp={false}
      />
    </div>,
  ];

  const filterPanel = (
    <FilterPanel
      filters={filters}
      onChange={setFilters}
      onReset={resetFilters}
      isOpen={true} // Default handled by template
      hideOpenForSale={true}
      hideSource={true}
      customDocumentOptions={['all', 'ขอสินเชื่อ', 'ขอเช่าซื้อ', 'ขอขายสด', 'ขอขายไฟแนนซ์']}
      customStatusOptions={[
        { value: 'all', label: 'ทั้งหมด' },
        { value: 'active', label: 'อนุมัติแล้ว' },
        { value: 'pending', label: 'รอพิจารณา' },
        { value: 'cancelled', label: 'ไม่อนุมัติ / ยกเลิก' }
      ]}
    />
  );

  return (
    <SalesSubDashboardTemplate
      title="รวมใบคำขอทั้งหมด"
      subtitle="ตรวจสอบและกรองสถานะใบคำขอสินเชื่อ เช่าซื้อ และขายสด"
      categoryLabel="Requests Dashboard"
      onRefresh={refresh}
      summaryCards={summaryCards}
      filterPanel={filterPanel}
    >
      <DashboardMainTable
        title="รายการใบคำขอ"
        subtitle="ประวัติการขออนุมัติทั้งหมด"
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

export default RequestsDashboardPage;
