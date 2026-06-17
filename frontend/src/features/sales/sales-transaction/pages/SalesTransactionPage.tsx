import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbFileText, TbEye, TbRefresh } from 'react-icons/tb';
import { FaMotorcycle } from 'react-icons/fa6';
import {
  DashboardMainTable,
  StatusBadge,
} from '@/components';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { Alert } from '@/utils/sweetalert';
import type { SalesTransaction, DeliveryStatus, FinancialStatus } from '../types';
import { useSalesTransactions } from '../hooks/useSalesTransactions';
import { SalesTransactionDetailModal } from '../components/SalesTransactionDetailModal';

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

const SalesCategoryCard = ({ title, value, icon, isActive, onClick, trend }: any) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-2xl border p-4 transition-all relative overflow-hidden group ${
        isActive 
          ? 'bg-primary-50 border-primary-200 shadow-sm ring-2 ring-primary-500/10' 
          : 'bg-white border-slate-200 hover:bg-slate-50 hover:shadow-sm'
      }`}
    >
      <div className="flex justify-between items-start mb-2 relative z-10">
        <div>
          <BodyText className={`font-medium text-sm ${isActive ? 'text-primary-700' : 'text-slate-500'}`}>{title}</BodyText>
          <SectionTitle className={`text-2xl font-bold mt-1 tabular-nums ${isActive ? 'text-primary-800' : 'text-slate-800'}`}>{value}</SectionTitle>
        </div>
        <div className={`p-2.5 rounded-xl ${isActive ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-500'}`}>
          {icon}
        </div>
      </div>
      
      {trend && (
        <div className="flex items-center gap-1.5 mt-2 relative z-10">
          <BodyText className={`text-xs font-medium ${isActive ? 'text-primary-600' : 'text-slate-500'}`}>
            {trend}
          </BodyText>
        </div>
      )}
    </button>
  );
};

const SalesTransactionPage = () => {
  const navigate = useNavigate();
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);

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

    setSelectedTransactionId(transaction.id);
  };

  const handleFilterChange = (changes: any) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.dateFrom !== undefined) setDateFilter({ ...dateFilter, from: changes.dateFrom, mode: 'range' });
    if (changes.dateTo !== undefined) setDateFilter({ ...dateFilter, to: changes.dateTo, mode: 'range' });
    if (changes.documentType !== undefined) {
      const selectedCat = categories.find((c: any) => c.label === changes.documentType);
      if (selectedCat) {
        setCategoryFilter(selectedCat.key);
      } else {
        setCategoryFilter('all');
      }
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setDateFilter({ mode: 'all' });
    setCategoryFilter('all');
  };

  const filterProps = {
    searchTerm,
    dateFrom: dateFilter.from,
    dateTo: dateFilter.to,
    documentType: categoryFilter === 'all' ? 'all' : categories.find((c: any) => c.key === categoryFilter)?.label || 'all',
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* 1. Header & Summary Cards */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
          <div>
            <SectionTitle as="h1" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <BodyText as="span" className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                <FaMotorcycle size={22} />
              </BodyText>
              รายการเคลื่อนไหวของการขาย
            </SectionTitle>
            <BodyText as="p" className="text-sm font-medium text-slate-500 mt-1">
              ตรวจสอบสถานะการขายสด, เช่าซื้อ, จัดไฟแนนซ์ และเอเยนต์
            </BodyText>
          </div>
          
          <div className="flex items-center">
            <button 
              onClick={() => refreshData ? refreshData() : window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
            >
              <TbRefresh className="w-4 h-4" />
              รีเฟรชข้อมูล
            </button>
          </div>
        </div>

        {/* Category Selection Cards - Dashboard Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {categories.map((cat: any) => {
            const Icon = cat.icon;
            const isActive = categoryFilter === cat.key;

            return (
              <SalesCategoryCard
                key={cat.key}
                title={cat.label}
                value={`${cat.count}`}
                icon={<Icon size={24} />}
                trend={`${cat.count} รายการ`}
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

      {/* 2. Main Table & Filters */}
      <div className="flex flex-col gap-3">
        {/* Horizontal Filter Bar */}
        <FilterPanel 
          filters={filterProps as any} 
          onChange={handleFilterChange} 
          onReset={resetFilters}
          hideSource={true}
          hideOpenForSale={true}
          hideBranch={true}
          hideStatus={true}
          hideVehicleCondition={true}
          hideVehicleType={true}
          customDocumentOptions={['all', ...categories.map((c: any) => c.label)]}
          documentTypeLabel="ประเภทการขาย"
          searchPlaceholder="ค้นหาเลขที่เอกสาร, ชื่อลูกค้า, เลขตัวถัง..."
        />

        <div className="w-full">
          <section aria-labelledby="sales-transaction-table-heading">
            <SectionTitle id="sales-transaction-table-heading" className="sr-only">Sales transaction table</SectionTitle>
            <DashboardMainTable
              title="รายการธุรกรรมการขาย"
              subtitle={`Total: ${filteredTransactions.length} Transactions`}
              icon={TbFileText}
              data={paginatedTransactions}
              onRowClick={(item) => handleViewDetail(item)}
              isWhiteHeader={true}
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
                      className="px-3 py-1.5 text-[13px] font-bold text-primary-600 bg-primary-50 border border-primary-100 hover:bg-primary-100 hover:border-primary-200 rounded-lg shadow-sm transition-all whitespace-nowrap"
                      title="ดูรายละเอียด"
                    >
                      เปิดดู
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
          </section>
        </div>
      </div>

      <SalesTransactionDetailModal 
        transactionId={selectedTransactionId} 
        onClose={() => setSelectedTransactionId(null)} 
      />
    </div>
  );
};

export default SalesTransactionPage;