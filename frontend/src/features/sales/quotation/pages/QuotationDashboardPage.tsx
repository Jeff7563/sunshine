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
        columns={[
          {
            header: 'เลขที่เอกสาร',
            key: 'invoiceNo',
            width: '15%',
            render: (item: SalesDashboardCase) => <span className="font-semibold text-gray-900">{item.invoiceNo || `QT-${item.id}`}</span>,
          },
          {
            header: 'ประเภทเอกสาร',
            key: 'documentType',
            width: '15%',
            align: 'center',
            render: (item: SalesDashboardCase) => <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{item.documentType || 'ใบเสนอราคา'}</span>,
          },
          {
            header: 'วันที่เสนอราคา',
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
                'active': { label: 'ปิดการขาย', color: 'bg-emerald-100 text-emerald-700' },
                'pending': { label: 'รอตัดสินใจ', color: 'bg-amber-100 text-amber-700' },
                'cancelled': { label: 'หมดอายุ', color: 'bg-red-100 text-red-700' },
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

export default QuotationDashboardPage;
