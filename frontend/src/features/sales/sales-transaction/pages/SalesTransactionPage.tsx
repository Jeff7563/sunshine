import { useNavigate } from 'react-router-dom';
import { TbFileText, TbEye } from 'react-icons/tb';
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

// ─── Status Helpers ─────────────────────────────────────────────────────────────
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
    <div className="space-y-6 p-8">
      {/* ── Header Section ──────────────────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
            <FaMotorcycle size={22} />
          </div>
          <div>
            <PageTitle>รายการเคลื่อนไหวของการขาย</PageTitle>
            <p className="text-sm text-gray-500 mt-1">Sales Transactions Movement</p>
          </div>
        </div>

        {/* ── Category Selection Cards ──────────────────────────────────────── */}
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
      </section>

      {/* ── Main Table ──────────────────────────────────────────────────────── */}
      <DashboardMainTable
        title="รายการธุรกรรมการขาย"
        subtitle={`Total: ${filteredTransactions.length} Transactions`}
        icon={TbFileText}
        onAsk={() => console.log('สอบถาม')}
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
              <span className="text-sm font-semibold text-orange-600 tracking-tight whitespace-nowrap">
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
            header: 'รถ',
            key: 'vehicle',
            width: '20%',
            render: (item: SalesTransaction) => (
              <span
                className="text-sm font-medium text-gray-700 truncate max-w-[250px]"
                title={item.display_vehicle}
              >
                {item.display_vehicle}
              </span>
            ),
          },
          {
            header: 'ยอดขายสุทธิ',
            key: 'net_sale_price',
            align: 'right',
            width: '12%',
            render: (item: SalesTransaction) => (
              <span className="text-sm font-bold text-gray-950 tabular-nums">
                {item.financial.net_sale_price.toLocaleString('th-TH')}
              </span>
            ),
          },
          {
            header: 'สถานะส่งมอบ',
            align: 'center',
            width: '10%',
            render: (item: SalesTransaction) => (
              <StatusBadge status={getDeliveryBadgeStatus(item.delivery_status)} />
            ),
          },
          {
            header: 'สถานะเงิน',
            align: 'center',
            width: '10%',
            render: (item: SalesTransaction) => (
              <StatusBadge status={getFinancialBadgeStatus(item.financial_status)} />
            ),
          },
          {
            header: 'เครื่องมือ',
            align: 'center',
            width: '8%',
            render: (item: SalesTransaction) => (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleViewDetail(item);
                }}
                className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-600 hover:border-orange-400 hover:text-orange-500 hover:bg-orange-50 hover:shadow-lg transition-all group/btn"
                title="ดูรายละเอียด"
              >
                <TbEye className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
              </button>
            ),
          },
        ]}
        pagination={{
          currentPage,
          totalItems: filteredTransactions.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
        }}
      />
    </div>
  );
};

export default SalesTransactionPage;
