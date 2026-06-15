import React, { useState, useMemo, useEffect } from 'react';
import { FaListUl } from 'react-icons/fa6';
import { 
  TbArrowsTransferDown, 
  TbFileCheck, 
  TbBuildingWarehouse, 
  TbFileDescription, 
  TbBan, 
  TbRefresh 
} from 'react-icons/tb';
import { DashboardMainTable, StatusBadge } from '@/components';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { formatDate } from '@/features/stock/utils/formatDate';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';
import type { StockTransferItem } from '../types';

const getBadgeStatus = (status: string) => {
  if (status === 'completed') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

const TransferHistoryPage = () => {
  const { items, fetchItems } = useStockTransfer();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState<{
    from: string | null;
    to: string | null;
  }>({ from: null, to: null });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    fetchItems(statusFilter === 'all' ? undefined : statusFilter as any);
  }, [fetchItems, statusFilter]);

  const summary = useMemo(() => {
    const totalTransfers = items.length;
    const totalVehicles = items.reduce((sum, i) => sum + (i.vehicles?.length || 0), 0);
    const completed = items.filter((i) => i.status === 'completed').length;
    const cancelled = items.filter((i) => i.status === 'cancelled').length;
    return { totalTransfers, totalVehicles, completed, cancelled };
  }, [items]);

  const filteredItems = items
    .filter((item) => statusFilter === 'all' || item.status === statusFilter)
    .filter((item) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase().trim();
      return (
        item.transfer_no.toLowerCase().includes(q) ||
        item.transfer_date.toLowerCase().includes(q) ||
        (item.from_warehouse_name || '').toLowerCase().includes(q) ||
        (item.to_warehouse_name || '').toLowerCase().includes(q) ||
        item.vehicles.some((v) => v.chassis_no.toLowerCase().includes(q))
      );
    })
    .filter((item) => {
      if (dateFilterVal.from && item.transfer_date < dateFilterVal.from) {
        return false;
      }
      if (dateFilterVal.to && item.transfer_date > dateFilterVal.to) {
        return false;
      }
      return true;
    });

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Map local state to FilterPanel's expected SalesDashboardFilters shape
  const filters: SalesDashboardFilters = {
    searchTerm: searchTerm,
    dateFrom: dateFilterVal.from || '',
    dateTo: dateFilterVal.to || '',
    branch: 'all',
    documentType: 'all',
    vehicleType: 'all',
    vehicleCondition: 'all',
    source: 'all',
    status: statusFilter as any,
    openForSale: 'all'
  };

  const handleFilterChange = (changes: Partial<SalesDashboardFilters>) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.status !== undefined) setStatusFilter(changes.status);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFilterVal({ from: null, to: null });
  };

  return (
    <div className="space-y-6 p-8 relative min-h-0 bg-white">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">ประวัติการโอนย้ายสินค้า</SectionTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Stock Transfer</BodyText>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองบิลการโอนย้ายคลังสินค้าและสาขาทั้งหมด</BodyText>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => fetchItems()}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรชข้อมูล
          </button>
        </div>
      </header>

      {/* Dashboard Filter Cards */}
      <section aria-labelledby="transfer-dashboard-summary-heading" className="space-y-4">
        <SectionTitle as="h2" id="transfer-dashboard-summary-heading" className="sr-only">Transfer dashboard summary</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileDescription size={20} />} title="บิลโอนย้ายทั้งหมด" value={`${summary.totalTransfers} รายการ`} trend="บิลรายการรออนุมัติหรือเคลื่อนย้าย" trendUp={false} />
          </div>
          <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBuildingWarehouse size={20} />} title="จำนวนรถที่โอนย้าย" value={`${summary.totalVehicles} คัน`} trend="จำนวนรถที่เคลื่อนย้ายสะสม" trendUp={true} />
          </div>
          <div onClick={() => setStatusFilter('completed')} className={`cursor-pointer transition-all ${statusFilter === 'completed' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileCheck size={20} />} title="โอนย้ายสำเร็จ" value={`${summary.completed} รายการ`} trend="ยืนยันการรับโอนย้ายเข้าคลังแล้ว" trendUp={true} />
          </div>
          <div onClick={() => setStatusFilter('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBan size={20} />} title="ยกเลิกรายการ" value={`${summary.cancelled} รายการ`} trend="รายการที่ไม่สำเร็จหรือยกเลิก" trendUp={false} />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        {/* FilterPanel */}
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          hideSource={true}
          hideOpenForSale={true}
          customDocumentOptions={['ใบโอนย้ายคลังสินค้า', 'ใบโอนย้ายต่างสาขา', 'อื่นๆ']}
          searchPlaceholder="ค้นหาเลขที่โอน, คลัง, เลขตัวถัง..."
        />

        <div className="w-full">
          <section aria-labelledby="transfer-dashboard-table-heading">
            <SectionTitle as="h2" id="transfer-dashboard-table-heading" className="sr-only">Transfer dashboard table</SectionTitle>
            <DashboardMainTable
              title="รายการประวัติโอนย้าย"
              subtitle={`Total: ${items.length} Transfers | ${summary.totalVehicles} Vehicles`}
              icon={FaListUl}
              isWhiteHeader={true}
              data={paginatedItems}
              rowClassName={(item: StockTransferItem) => 
                item.status === 'cancelled' 
                  ? 'bg-red-50/10 opacity-70 grayscale-[0.2]' 
                  : ''
              }
              columns={[
                { 
                  header: 'เลขที่โอน', 
                  key: 'transfer_no', 
                  width: '15%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => (
                    <BodyText as="span" className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>
                      {item.transfer_no}
                    </BodyText>
                  ) 
                },
                { 
                  header: 'วันที่โอน', 
                  key: 'transfer_date', 
                  width: '15%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => (
                    <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">
                      {formatDate(item.transfer_date)}
                    </BodyText>
                  ) 
                },
                { 
                  header: 'คลังสินค้าต้นทาง', 
                  key: 'from_warehouse_name', 
                  width: '25%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => (
                    <div className="flex flex-col">
                      <BodyText as="span" className="text-sm font-medium text-gray-850">{item.from_warehouse_name}</BodyText>
                      <BodyText as="span" className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{item.from_branch_name}</BodyText>
                    </div>
                  ) 
                },
                { 
                  header: 'คลังสินค้าปลายทาง', 
                  key: 'to_warehouse_name', 
                  width: '25%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => (
                    <div className="flex flex-col">
                      <BodyText as="span" className="text-sm font-medium text-gray-850">{item.to_warehouse_name}</BodyText>
                      <BodyText as="span" className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{item.to_branch_name}</BodyText>
                    </div>
                  ) 
                },
                { 
                  header: 'จำนวนรถ', 
                  align: 'center', 
                  width: '10%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => (
                    <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm whitespace-nowrap">
                      {(item.vehicles || []).length} คัน
                    </BodyText>
                  ) 
                },
                { 
                  header: 'สถานะ', 
                  align: 'center', 
                  width: '10%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => {
                    const getBadgeStatus = (status: string) => {
                      if (status === 'completed' || status === 'recorded' || status === 'approved') return 'recorded';
                      if (status === 'pending') return 'pending';
                      return 'cancelled';
                    };
                    return <StatusBadge status={getBadgeStatus(item.status)} />;
                  }
                }
              ]}
              pagination={{ 
                currentPage, 
                totalItems: filteredItems.length, 
                pageSize, 
                onPageChange: setCurrentPage, 
                onPageSizeChange: (s) => { 
                  setPageSize(s); 
                  setCurrentPage(1); 
                } 
              }}
            />
          </section>
        </div>
      </div>
    </div>
  );
};

export default TransferHistoryPage;
