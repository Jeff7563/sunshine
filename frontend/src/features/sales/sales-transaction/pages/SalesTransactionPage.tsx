import { useNavigate } from 'react-router-dom';
import { TbFileText, TbEye, TbRefresh } from 'react-icons/tb';
import { FaMotorcycle } from 'react-icons/fa6';
import {
  SummaryCard,
  DashboardMainTable,
  PageTitle,
  StatusBadge,
} from '@/components';
import { Alert } from '@/utils/sweetalert';
import type { SalesTransaction, DeliveryStatus, FinancialStatus } from '../types';
import { useSalesTransactions } from '../hooks/useSalesTransactions';

const getDeliveryBadgeStatus = (status: DeliveryStatus): 'completed' | 'pending' | 'cancelled' => {
  if (status === 'delivered') return 'completed';
  if (status === 'pending_preparation') return 'pending';
  return 'cancelled';
};

const getFinancialBadgeStatus = (status: FinancialStatus): 'completed' | 'pending' | 'cancelled' => {
  if (status === 'fully_paid') return 'completed';
  if (status === 'awaiting_down_payment' || status === 'awaiting_finance_transfer') return 'pending';
  return 'cancelled';
};

const SalesTransactionPage = () => {
  const navigate = useNavigate();

  const {
    categoryFilter,
    setCategoryFilter,
    searchTerm,
    setSearchTerm,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    dateFilter,
    setDateFilter,
    categories,
    filteredTransactions,
    paginatedTransactions,
    refreshData
  } = useSalesTransactions();

  const handleViewDetail = (transaction: SalesTransaction) => {
    if (!transaction || !transaction.id) {
      Alert.error('ไม่พบข้อมูล', 'No data found in this item');
      return;
    }

    if (!transaction.invoice_no || !transaction.vehicle || !transaction.crm) {
      Alert.error('ไม่พบข้อมูล', 'No data found in this item');
      return;
    }

    navigate(`/sales/transaction/${transaction.id}`);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden">
      {/* Sticky Header Section */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 px-8 py-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500 shadow-sm">
              <FaMotorcycle size={22} />
            </div>
            <div>
              <PageTitle>รายการเคลื่อนไหวของการขาย</PageTitle>
              <p className="text-sm text-gray-500 mt-1">Sales Transactions Movement</p>
            </div>
          </div>
          
          <button 
            onClick={() => refreshData ? refreshData() : window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-xl font-medium shadow-sm transition-all active:scale-95"
          >
            <TbRefresh className="w-5 h-5" />
            รีเฟรชข้อมูล
          </button>
        </div>

        {/* Category Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {categories.map((cat: any) => {
            const Icon = cat.icon;
            const isActive = categoryFilter === cat.key;

            return (
              <SummaryCard
                key={cat.key}
                icon={Icon}
                label={cat.label}
                value={cat.count}
                unit="รายการ"
                color={cat.color}
                isActive={isActive}
                onClick={() => {
                  setCategoryFilter(cat.key);
                  setCurrentPage(1);
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <DashboardMainTable
          title="รายการธุรกรรมการขาย"
          subtitle={`Total: ${filteredTransactions.length} Transactions`}
          icon={TbFileText}
          onAsk={() => {}}
          dateFilter={{
            value: dateFilter,
            onChange: setDateFilter,
          }}
          searchConfig={{
            value: searchTerm,
            onChange: setSearchTerm,
            placeholder: 'ค้นหาเลขที่เอกสาร, ชื่อลูกค้า, เลขตัวถัง...',
          }}
          data={paginatedTransactions}
          onRowClick={(item) => handleViewDetail(item)}
          columns={[
            {
              header: 'เลขที่เอกสาร',
              key: 'invoice_no',
              width: '15%',
              render: (item: SalesTransaction) => (
                <span className="text-sm font-semibold text-primary-600 tracking-tight whitespace-nowrap">
                  {item.invoice_no}
                </span>
              ),
            },
            {
              header: 'วันที่',
              key: 'transaction_datetime',
              width: '12%',
              render: (item: SalesTransaction) => (
                <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                  {item.display_date}
                </span>
              ),
            },
            {
              header: 'ลูกค้า',
              key: 'customer_name',
              width: '20%',
              render: (item: SalesTransaction) => (
                <span
                  className="text-sm font-semibold text-gray-950 truncate max-w-[200px]"
                  title={item.crm.customer_name}
                >
                  {item.crm.customer_name}
                </span>
              ),
            },
            {
              header: 'ยี่ห้อ / รุ่น',
              key: 'vehicle',
              width: '18%',
              render: (item: SalesTransaction) => (
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gray-900 truncate">
                    {item.vehicle.brand} {item.vehicle.model}
                  </span>
                  <span className="text-xs text-gray-500 truncate">
                    {item.vehicle.chassis_no}
                  </span>
                </div>
              ),
            },
            {
              header: 'การจัดส่ง',
              key: 'delivery_status',
              width: '12%',
              align: 'center',
              render: (item: SalesTransaction) => (
                <StatusBadge status={getDeliveryBadgeStatus(item.delivery_status)}>
                  {item.display_delivery_status}
                </StatusBadge>
              ),
            },
            {
              header: 'การเงิน',
              key: 'financial_status',
              width: '13%',
              align: 'center',
              render: (item: SalesTransaction) => (
                <StatusBadge status={getFinancialBadgeStatus(item.financial_status)}>
                  {item.display_financial_status}
                </StatusBadge>
              ),
            },
            {
              header: 'จัดการ',
              key: 'actions',
              width: '10%',
              align: 'center',
              render: (item: SalesTransaction) => (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewDetail(item);
                  }}
                  className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  title="ดูรายละเอียด"
                >
                  <TbEye className="w-5 h-5" />
                </button>
              ),
            },
          ]}
          pagination={{
            currentPage,
            totalItems: filteredTransactions.length,
            pageSize,
            onPageChange: setCurrentPage,
            onPageSizeChange: setPageSize,
          }}
        />
      </div>
    </div>
  );
};

export default SalesTransactionPage;