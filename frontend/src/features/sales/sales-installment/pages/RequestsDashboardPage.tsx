import { TbDashboard, TbFileText, TbCheck, TbX, TbClock } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { SummaryCard } from '@/components/data-display';
import { formatDate } from '@/features/stock/utils/formatDate';
import { usePagination } from '@/shared';
import { FilterPanel } from '../../sales-dashboard/components/FilterPanel';
import { CaseRowActions } from '../../sales-dashboard/components/CaseRowActions';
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
    <SummaryCard key="1" label="ใบคำขอทั้งหมด" value={summary.total} unit="รายการ" color="blue" icon={TbFileText} />,
    <SummaryCard key="2" label="รอพิจารณา" value={summary.pending} unit="รายการ" color="amber" icon={TbClock} />,
    <SummaryCard key="3" label="อนุมัติแล้ว" value={summary.approved} unit="รายการ" color="emerald" icon={TbCheck} />,
    <SummaryCard key="4" label="ไม่อนุมัติ / ยกเลิก" value={summary.rejected} unit="รายการ" color="red" icon={TbX} />,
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
