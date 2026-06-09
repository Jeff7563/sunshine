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

const OrderDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const { cases, loading, error, refresh, cancelCase } = useSalesDashboard();
  const pageSize = 10;

  // Filter only Sales Record types
  const orderCases = useMemo(() => {
    return cases.filter(c => 
      c.documentType.includes('ขายสด') || 
      c.documentType.includes('ไฟแนนซ์') ||
      c.documentType.includes('เช่าซื้อ') ||
      c.source === 'direct-sale'
    );
  }, [cases]);

  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: orderCases,
    pageSize,
    resetDeps: [orderCases],
  });

  const handleEdit = (item: SalesDashboardCase) => {
    navigate('/sales/order');
  };

  const handleCancel = async (item: SalesDashboardCase) => {
    await cancelCase(item.id);
  };

  const summary = {
    total: orderCases.length,
    cash: orderCases.filter(c => c.documentType.includes('ขายสด')).length,
    finance: orderCases.filter(c => c.documentType.includes('ไฟแนนซ์')).length,
    installment: orderCases.filter(c => c.documentType.includes('เช่าซื้อ')).length,
  };

  const summaryCards = [
    <SummaryCard key="1" label="รายการขายทั้งหมด" value={summary.total} unit="รายการ" color="blue" icon={TbFileText} />,
    <SummaryCard key="2" label="ขายสด" value={summary.cash} unit="รายการ" color="emerald" icon={TbCheck} />,
    <SummaryCard key="3" label="ขายไฟแนนซ์" value={summary.finance} unit="รายการ" color="amber" icon={TbClock} />,
    <SummaryCard key="4" label="ขายเช่าซื้อ" value={summary.installment} unit="รายการ" color="purple" icon={TbCheck} />,
  ];

  const filterPanel = (
    <FilterPanel
      filters={filters}
      onChange={setFilters}
      onReset={resetFilters}
      isOpen={true}
      hideOpenForSale={true}
      hideSource={false}
      customDocumentOptions={['all', 'ขายสด', 'ขายไฟแนนซ์', 'ขายเช่าซื้อ', 'ขายส่งเอเย่นต์']}
      customStatusOptions={[
        { value: 'all', label: 'ทั้งหมด' },
        { value: 'active', label: 'ใช้งาน' },
        { value: 'cancelled', label: 'ยกเลิก' }
      ]}
    />
  );

  return (
    <SalesSubDashboardTemplate
      title="รวมบันทึกการขายทั้งหมด"
      subtitle="ตรวจสอบและกรองสถานะบันทึกการขายทุกประเภท"
      categoryLabel="Sales Record Dashboard"
      onRefresh={refresh}
      summaryCards={summaryCards}
      filterPanel={filterPanel}
    >
      <DashboardMainTable
        title="รายการบันทึกการขาย"
        subtitle="ประวัติการขายทั้งหมด"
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
            render: (item: SalesDashboardCase) => <span className="font-semibold text-gray-900">{item.invoiceNo || `SA-${item.id}`}</span>,
          },
          {
            header: 'ประเภทเอกสาร',
            key: 'documentType',
            width: '15%',
            align: 'center',
            render: (item: SalesDashboardCase) => <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">{item.documentType || 'ขายสด'}</span>,
          },
          {
            header: 'วันที่',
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
                'active': { label: 'ใช้งาน', color: 'bg-emerald-100 text-emerald-700' },
                'pending': { label: 'รอดำเนินการ', color: 'bg-amber-100 text-amber-700' },
                'cancelled': { label: 'ยกเลิก', color: 'bg-red-100 text-red-700' },
              };
              const s = statusMap[item.status] || statusMap['active'];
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

export default OrderDashboardPage;
