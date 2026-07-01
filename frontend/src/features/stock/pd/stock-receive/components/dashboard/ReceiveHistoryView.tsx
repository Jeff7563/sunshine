import React from 'react';
import { FaPencil } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbBan, TbSearch, TbCalendarSearch, TbRefresh } from 'react-icons/tb';
import { DashboardMainTable, StatusBadge } from '@/components';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { VoidModal } from '@/features/stock/components';
import { formatDateBuddhist as formatDate } from '@/utils/format';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import type { SalesDashboardFilters } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';
import type { DateFilterValue } from '@/components/data-display';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

export interface ReceiveHistoryViewProps {
  items: StockReceiveItem[];
  filteredItems: StockReceiveItem[];
  paginatedItems: StockReceiveItem[];
  totalVehicles: number;
  searchTerm: string;
  statusFilter: 'all' | 'received' | 'pending' | 'cancelled';
  dateFilterVal: DateFilterValue;
  filters: SalesDashboardFilters;
  currentPage: number;
  pageSize: number;
  voidModalOpen: boolean;
  itemToVoid: StockReceiveItem | null;
  userName: string;
  statusBadge: (item: StockReceiveItem) => React.ReactNode;
  onRefresh: () => void;
  onStatusFilterChange: (status: 'all' | 'received' | 'pending' | 'cancelled') => void;
  onFilterChange: (changes: Partial<SalesDashboardFilters>) => void;
  onResetFilters: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onRowClick: (item: StockReceiveItem) => void;
  onEdit: (item: StockReceiveItem) => void;
  onCancelClick: (e: React.MouseEvent, item: StockReceiveItem) => void;
  onVoidClose: () => void;
  onVoidConfirm: (reason: string) => void;
}

export default function ReceiveHistoryView({
  items,
  filteredItems,
  paginatedItems,
  totalVehicles,
  statusFilter,
  filters,
  currentPage,
  pageSize,
  voidModalOpen,
  itemToVoid,
  userName,
  statusBadge,
  onRefresh,
  onStatusFilterChange,
  onFilterChange,
  onResetFilters,
  onPageChange,
  onPageSizeChange,
  onRowClick,
  onEdit,
  onCancelClick,
  onVoidClose,
  onVoidConfirm,
}: ReceiveHistoryViewProps) {
  return (
    <div className="space-y-6 p-8 relative min-h-0 bg-white">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">
              ประวัติการรับสินค้าเข้าสต็อก
            </SectionTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">
              Stock Receive
            </BodyText>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            ตรวจสอบและกรองบิลรับรถเข้าสต็อกทั้งหมด
          </BodyText>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรชข้อมูล
          </button>
        </div>
      </header>

      <section aria-labelledby="stock-dashboard-summary-heading" className="space-y-4">
        <SectionTitle as="h2" id="stock-dashboard-summary-heading" className="sr-only">
          Stock dashboard summary
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div
            onClick={() => onStatusFilterChange('all')}
            className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
          >
            <MetricCard
              icon={<TbBuildingWarehouse size={20} />}
              title="รถใหม่ในสต็อก"
              value={`${totalVehicles} คัน`}
              trend="ตรวจสอบความถูกต้องและสภาพรถ"
              trendUp={true}
            />
          </div>
          <div
            onClick={() => onStatusFilterChange('all')}
            className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
          >
            <MetricCard
              icon={<TbFileDescription size={20} />}
              title="บิลรับรถทั้งหมด"
              value={`${items.length} รายการ`}
              trend="รออนุมัติหรือตรวจสอบ"
              trendUp={false}
            />
          </div>
          <div
            onClick={() => onStatusFilterChange('received')}
            className={`cursor-pointer transition-all ${statusFilter === 'received' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
          >
            <MetricCard
              icon={<TbCalendarSearch size={20} />}
              title="ยืนยันการรับแล้ว"
              value={`${items.filter((i) => i.status === 'received').length} รายการ`}
              trend="นำเข้าสต็อกเรียบร้อย"
              trendUp={true}
            />
          </div>
          <div
            onClick={() => onStatusFilterChange('cancelled')}
            className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
          >
            <MetricCard
              icon={<TbBan size={20} />}
              title="ยกเลิกรายการ"
              value={`${items.filter((i) => i.status === 'cancelled').length} รายการ`}
              trend="รายการที่ไม่ใช้งาน"
              trendUp={false}
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        <FilterPanel
          filters={filters}
          onChange={onFilterChange}
          onReset={onResetFilters}
          hideSource={true}
          hideOpenForSale={true}
          customDocumentOptions={['ใบรับรถเข้าสต็อก', 'อื่นๆ']}
        />

        <div className="w-full">
          <section aria-labelledby="stock-dashboard-table-heading">
            <SectionTitle as="h2" id="stock-dashboard-table-heading" className="sr-only">
              Stock dashboard table
            </SectionTitle>
            <DashboardMainTable
              title="รายการประวัติรับรถ"
              subtitle={`Total: ${items.length} Receipts | ${totalVehicles} Vehicles`}
              icon={TbFileDescription}
              isWhiteHeader={true}
              data={paginatedItems}
              onRowClick={onRowClick}
              rowClassName={(item: StockReceiveItem) =>
                item.status === 'cancelled' ? 'bg-red-50/10 opacity-70 grayscale-[0.2]' : ''
              }
              columns={[
                {
                  header: 'เลขที่รับ',
                  key: 'receive_id',
                  width: '15%',
                  headerClassName:
                    'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                  render: (item) => (
                    <BodyText
                      as="span"
                      className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}
                    >
                      {item.receive_id}
                    </BodyText>
                  ),
                },
                {
                  header: 'วันที่รับ',
                  key: 'receive_date',
                  width: '15%',
                  headerClassName:
                    'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                  render: (item) => (
                    <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">
                      {formatDate(item.receive_date)}
                    </BodyText>
                  ),
                },
                {
                  header: 'เลขที่ใบส่งสินค้า',
                  key: 'delivery_no',
                  width: '15%',
                  headerClassName:
                    'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                  render: (item) => (
                    <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">
                      {item.delivery_no || '-'}
                    </BodyText>
                  ),
                },
                {
                  header: 'ผู้จำหน่าย',
                  width: '25%',
                  headerClassName:
                    'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                  render: (item) => (
                    <BodyText
                      as="span"
                      className="text-sm font-medium text-gray-950 uppercase truncate max-w-[300px]"
                      title={item.creditor_name}
                    >
                      {item.creditor_name}
                    </BodyText>
                  ),
                },
                {
                  header: 'จำนวนรถ',
                  align: 'center',
                  width: '10%',
                  headerClassName:
                    'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                  render: (item) => (
                    <BodyText
                      as="span"
                      className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm whitespace-nowrap"
                    >
                      {(item.vehicles || []).length} คัน
                    </BodyText>
                  ),
                },
                {
                  header: 'สถานะ',
                  align: 'center',
                  width: '10%',
                  headerClassName:
                    'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                  render: (item) => statusBadge(item),
                },
                {
                  header: 'เครื่องมือ',
                  align: 'center',
                  width: '10%',
                  headerClassName:
                    'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
                  render: (item) => (
                    <div className="flex justify-center gap-2 transition-all">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(item);
                        }}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${
                          item.status === 'pending'
                            ? 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                            : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 shadow-md'
                        }`}
                        title={item.status === 'pending' ? 'แก้ไขรายการ' : 'ดูรายละเอียด (บันทึกแล้ว)'}
                      >
                        {item.status === 'pending' ? (
                          <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        ) : (
                          <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        )}
                      </button>

                      {item.status !== 'cancelled' && (
                        <button
                          onClick={(e) => onCancelClick(e, item)}
                          className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-400 hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50 hover:shadow-lg transition-all group/btn"
                          title="ยกเลิกรายการ"
                        >
                          <TbBan className="w-[1.125rem] h-[1.125rem] group-hover/btn:scale-110 transition-transform" />
                        </button>
                      )}
                    </div>
                  ),
                },
              ]}
              pagination={{
                currentPage,
                totalItems: filteredItems.length,
                pageSize,
                onPageChange,
                onPageSizeChange: (s) => {
                  onPageSizeChange(s);
                  onPageChange(1);
                },
              }}
            />
          </section>
        </div>
      </div>

      <VoidModal
        open={voidModalOpen}
        onClose={onVoidClose}
        onConfirm={onVoidConfirm}
        docNo={itemToVoid?.receive_id || '-'}
        docType="ใบรับรถเข้าสต็อก"
        title="ยกเลิกใบรับสินค้า"
        requestedBy={userName}
        voidDate={formatDate(new Date().toISOString())}
      />
    </div>
  );
}
