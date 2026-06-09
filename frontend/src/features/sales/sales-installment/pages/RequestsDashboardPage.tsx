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

const RequestsDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const { cases, loading, error, refresh, cancelCase } = useSalesDashboard();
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
        columns={[
          {
            header: 'เลขที่ใบคำขอ',
            key: 'invoiceNo',
            width: '15%',
            render: (item: SalesDashboardCase) => <span className="font-semibold text-gray-900">{item.invoiceNo || `REQ-${item.id}`}</span>,
          },
          {
            header: 'ประเภทใบคำขอ',
            key: 'documentType',
            width: '15%',
            align: 'center',
            render: (item: SalesDashboardCase) => <span className="text-sm font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full">{item.documentType || 'ขอสินเชื่อ'}</span>,
          },
          {
            header: 'วันที่ขอ',
            key: 'date',
            width: '15%',
            align: 'center',
            render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{formatDate(item.date)}</span>,
          },
          {
            header: 'สาขา',
            key: 'branch',
            width: '15%',
            render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{item.branch}</span>,
          },
          {
            header: 'ชื่อลูกค้า',
            key: 'customerName',
            width: '20%',
            render: (item: SalesDashboardCase) => <span className="text-sm font-medium text-gray-900">{item.customerName}</span>,
          },
          {
            header: 'สถานะ',
            key: 'status',
            width: '10%',
            align: 'center',
            render: (item: SalesDashboardCase) => {
              const statusMap: any = {
                'active': { label: 'อนุมัติ', color: 'bg-emerald-100 text-emerald-700' },
                'pending': { label: 'รอพิจารณา', color: 'bg-amber-100 text-amber-700' },
                'cancelled': { label: 'ไม่อนุมัติ', color: 'bg-red-100 text-red-700' },
              };
              const s = statusMap[item.status] || statusMap['pending'];
              return <span className={`text-xs font-bold px-2 py-1 rounded-md ${s.color}`}>{s.label}</span>;
            },
          },
          {
            header: '',
            key: 'actions',
            width: '10%',
            align: 'right',
            render: (item: SalesDashboardCase) => (
              <CaseRowActions
                item={item}
                onEdit={() => handleEdit(item)}
                onCancel={() => handleCancel(item)}
              />
            ),
          },
        ]}
      />
    </SalesSubDashboardTemplate>
  );
};

export default RequestsDashboardPage;
