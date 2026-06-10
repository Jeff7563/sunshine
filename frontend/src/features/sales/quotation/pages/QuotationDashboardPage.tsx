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

const QuotationDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const { cases, loading, error, refresh, cancelCase } = useSalesDashboard();
  const pageSize = 10;

  // Filter only Quotation types
  const quotationCases = useMemo(() => {
    return cases.filter(c => 
      c.documentType.includes('เสนอราคา') || 
      c.documentType.includes('ประเมิน')
    );
  }, [cases]);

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
    <SummaryCard key="1" label="ใบเสนอราคาทั้งหมด" value={summary.total} unit="รายการ" color="blue" icon={TbFileText} />,
    <SummaryCard key="2" label="รอตัดสินใจ" value={summary.pending} unit="รายการ" color="amber" icon={TbClock} />,
    <SummaryCard key="3" label="ปิดการขายได้" value={summary.converted} unit="รายการ" color="emerald" icon={TbCheck} />,
    <SummaryCard key="4" label="หมดอายุ / ยกเลิก" value={summary.expired} unit="รายการ" color="red" icon={TbX} />,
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
