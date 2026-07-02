import { useEffect } from 'react';
import { TbFileText, TbCheck, TbClock, TbX } from 'react-icons/tb';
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

const RequestDashboardPage = () => {
  const navigate = useNavigate();
  const { account } = useAuth();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();

  useEffect(() => {
    if (!filters.branch && account?.branch_name) {
      setFilters({ branch: account.branch_name });
    }
  }, [account?.branch_name, filters.branch, setFilters]);
  const { cases: requestCases, loading, error, refresh, cancelCase } = useSalesDashboard(
    (c) => c.documentType.includes('คำขอ') || c.source === 'request'
  );
  const pageSize = 10;

  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: requestCases,
    pageSize,
    resetDeps: [requestCases],
  });

  const handleEdit = (_item: SalesDashboardCase) => {
    // Navigate to approval page based on type
    navigate('/sales/installment/credit-approval');
  };

  const handleCancel = async (item: SalesDashboardCase) => {
    await cancelCase(item.id);
  };

  const summary = {
    total: requestCases.length,
    pending: requestCases.filter(c => c.status === 'pending' || c.status === 'active').length,
    approved: requestCases.filter(c => c.status === 'approved').length,
    rejected: requestCases.filter(c => c.status === 'cancelled' || c.status === 'rejected').length,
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
        trend="คำขอทั้งหมดในระบบ"
        trendUp={true}
      />
    </div>,
    <div
      key="2"
      onClick={() => setFilters({ status: 'active' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'active'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbClock size={20} />}
        title="รออนุมัติ"
        value={`${summary.pending} รายการ`}
        trend="รอพิจารณาสินเชื่อ"
        trendUp={false}
      />
    </div>,
    <div
      key="3"
      onClick={() => setFilters({ status: 'approved' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'approved'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbCheck size={20} />}
        title="อนุมัติแล้ว"
        value={`${summary.approved} รายการ`}
        trend="ผ่านการพิจารณา"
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
        trend="ไม่ผ่านเงื่อนไข"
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
      customDocumentOptions={['all', 'คำขอสินเชื่อ', 'คำขอเช่าซื้อ', 'คำขอขายสด', 'คำขอไฟแนนซ์']}
      customStatusOptions={[
        { value: 'all', label: 'ทั้งหมด' },
        { value: 'active', label: 'รออนุมัติ' },
        { value: 'approved', label: 'อนุมัติแล้ว' },
        { value: 'cancelled', label: 'ไม่อนุมัติ / ยกเลิก' }
      ]}
    />
  );

  return (
    <SalesSubDashboardTemplate
      title="Dashboard อนุมัติใบคำขอ"
      subtitle="ตรวจสอบและอนุมัติใบคำขอสินเชื่อ ขายสด และไฟแนนซ์"
      categoryLabel="Request Approval Dashboard"
      onRefresh={refresh}
      summaryCards={summaryCards}
      filterPanel={filterPanel}
    >
      <DashboardMainTable
        title="รายการใบคำขอ"
        subtitle="ประวัติใบคำขอทั้งหมดและการอนุมัติ"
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
            header: 'เลขที่ใบคำขอ',
            key: 'invoiceNo',
            width: '15%',
            render: (item: SalesDashboardCase) => <span className="font-semibold text-gray-900">{item.invoiceNo || `REQ-${item.id}`}</span>,
          },
          {
            header: 'ประเภทเอกสาร',
            key: 'documentType',
            width: '15%',
            align: 'center',
            render: (item: SalesDashboardCase) => <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">{item.documentType || 'คำขอสินเชื่อ'}</span>,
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
                'active': { label: 'รออนุมัติ', color: 'bg-amber-100 text-amber-700' },
                'approved': { label: 'อนุมัติแล้ว', color: 'bg-emerald-100 text-emerald-700' },
                'cancelled': { label: 'ไม่อนุมัติ', color: 'bg-red-100 text-red-700' },
                'rejected': { label: 'ไม่อนุมัติ', color: 'bg-red-100 text-red-700' },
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

export default RequestDashboardPage;
