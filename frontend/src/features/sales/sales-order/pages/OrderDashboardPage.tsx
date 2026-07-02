import { useEffect } from 'react';
import { TbFileText, TbCheck, TbClock } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { formatDateBuddhist as formatDate } from '@/utils/format';
import { usePagination } from '@/components/pagination';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { CaseRowActions } from '@/components/dashboard/CaseRowActions';
import { useSalesDashboardStore } from '@/regionAPI/sl/pageHooks/sales-dashboard/store';
import { useSalesDashboard } from '@/regionAPI/sl/pageHooks/sales-dashboard/hooks/useSalesDashboard';
import { SalesSubDashboardTemplate } from '../../components/SalesSubDashboardTemplate';
import { useAuth } from '@/regionAPI/auth/useAuth';
import type { SalesDashboardCase } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';

const OrderDashboardPage = () => {
  const navigate = useNavigate();
  const { account } = useAuth();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();

  useEffect(() => {
    if (!filters.branch && account?.branch_name) {
      setFilters({ branch: account.branch_name });
    }
  }, [account?.branch_name, filters.branch, setFilters]);
  const { cases: orderCases, loading, error, refresh, cancelCase } = useSalesDashboard(
    (c) => c.documentType.includes('ขายสด') || c.documentType.includes('ไฟแนนซ์') || c.documentType.includes('เช่าซื้อ') || c.source === 'direct-sale'
  );
  const pageSize = 10;

  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: orderCases,
    pageSize,
    resetDeps: [orderCases],
  });

  const handleEdit = (_item: SalesDashboardCase) => {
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
    <div
      key="1"
      onClick={() => setFilters({ documentType: 'all' })}
      className={`cursor-pointer transition-all ${
        filters.documentType === 'all' || !filters.documentType
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbFileText size={20} />}
        title="รายการขายทั้งหมด"
        value={`${summary.total} รายการ`}
        trend="ประวัติการขายทั้งหมด"
        trendUp={true}
      />
    </div>,
    <div
      key="2"
      onClick={() => setFilters({ documentType: 'ขายสด' })}
      className={`cursor-pointer transition-all ${
        filters.documentType === 'ขายสด'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbCheck size={20} />}
        title="ขายสด"
        value={`${summary.cash} รายการ`}
        trend="ชำระสดหน้าร้าน"
        trendUp={true}
      />
    </div>,
    <div
      key="3"
      onClick={() => setFilters({ documentType: 'ขายไฟแนนซ์' })}
      className={`cursor-pointer transition-all ${
        filters.documentType === 'ขายไฟแนนซ์'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbClock size={20} />}
        title="ขายไฟแนนซ์"
        value={`${summary.finance} รายการ`}
        trend="รอสถาบันการเงินอนุมัติ"
        trendUp={true}
      />
    </div>,
    <div
      key="4"
      onClick={() => setFilters({ documentType: 'ขายเช่าซื้อ' })}
      className={`cursor-pointer transition-all ${
        filters.documentType === 'ขายเช่าซื้อ'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbCheck size={20} />}
        title="ขายเช่าซื้อ"
        value={`${summary.installment} รายการ`}
        trend="จัดไฟแนนซ์ภายในบริษัท"
        trendUp={true}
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
        icon={TbFileText}
        isWhiteHeader={true}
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
            render: (item: SalesDashboardCase) => <span className="text-sm font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-full">{item.documentType || 'ขายสด'}</span>,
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
            header: 'ประเภทรถ',
            key: 'vehicleType',
            width: '10%',
            align: 'center',
            render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{item.vehicleType === 'new' ? 'รถใหม่' : 'รถมือสอง'}</span>,
          },
          {
            header: 'สถานะ',
            key: 'status',
            width: '10%',
            align: 'center',
            render: (item: SalesDashboardCase) => {
              const statusMap: any = {
                'active': { label: 'ใช้งาน', color: 'bg-primary-100 text-primary-700' },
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
