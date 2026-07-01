import React from 'react';
import { FaPencil } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription, TbBan, TbSearch, TbCalendarSearch } from 'react-icons/tb';
import { DashboardMainTable, StatusBadge } from '@/components';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { VoidModal } from '@/features/stock/components';
import { formatDateBuddhist as formatDate } from '@/utils/format';
import type { StockCostItem } from '@/regionAPI/st/st_stock_cost/types';
import type { SalesDashboardFilters } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';
import type { DateFilterValue } from '@/components/data-display';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const getBadgeStatus = (status: string) => {
  if (status === 'recorded') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

const statusBadge = (status: string) => (
  <StatusBadge status={getBadgeStatus(status)} />
);

export interface CostHistoryViewProps {
  items: StockCostItem[];
  filteredItems: StockCostItem[];
  paginatedItems: StockCostItem[];
  totalVehiclesCount: number;
  totalCostAmount: number;
  searchTerm: string;
  statusFilter: 'all' | 'recorded' | 'pending' | 'cancelled';
  dateFilterVal: DateFilterValue;
  filters: SalesDashboardFilters;
  currentPage: number;
  pageSize: number;
  voidModalOpen: boolean;
  itemToVoid: StockCostItem | null;
  userName: string;
  onStatusFilterChange: (status: 'all' | 'recorded' | 'pending' | 'cancelled') => void;
  onFilterChange: (changes: Partial<SalesDashboardFilters>) => void;
  onResetFilters: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onRowClick: (item: StockCostItem) => void;
  onEdit: (item: StockCostItem) => void;
  onCancelClick: (e: React.MouseEvent, item: StockCostItem) => void;
  onVoidClose: () => void;
  onVoidConfirm: (reason: string) => void;
}

export default function CostHistoryView({
  items,
  filteredItems,
  paginatedItems,
  totalVehiclesCount,
  totalCostAmount,
  statusFilter,
  filters,
  currentPage,
  pageSize,
  voidModalOpen,
  itemToVoid,
  userName,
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
}: CostHistoryViewProps) {
  return (
    <div className="space-y-6 p-8 relative min-h-0 bg-white">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">ประวัติต้นทุนสินค้ารับ</SectionTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Stock Cost</BodyText>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและสอบถามรายการบันทึกต้นทุนสินค้ารับทั้งหมด</BodyText>
        </div>
      </header>

      <section aria-labelledby="stock-cost-summary-heading" className="space-y-4">
        <SectionTitle as="h2" id="stock-cost-summary-heading" className="sr-only">Stock cost summary</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div onClick={() => onStatusFilterChange('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbCurrencyBaht size={20} />} title="ยอดเงินทุนสะสม" value={`${totalCostAmount.toLocaleString()} บาท`} trend="ยอดรวมสุทธิรวมภาษีซื้อ" trendUp={true} />
          </div>
          <div onClick={() => onStatusFilterChange('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileDescription size={20} />} title="บิลต้นทุนทั้งหมด" value={`${items.length} รายการ`} trend="จำนวนบิลรับเข้าทั้งหมด" trendUp={false} />
          </div>
          <div onClick={() => onStatusFilterChange('recorded')} className={`cursor-pointer transition-all ${statusFilter === 'recorded' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbCalendarSearch size={20} />} title="บันทึกสำเร็จ" value={`${items.filter(i => i.status === 'recorded').length} รายการ`} trend="บันทึกต้นทุนเข้าระบบแล้ว" trendUp={true} />
          </div>
          <div onClick={() => onStatusFilterChange('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBan size={20} />} title="ยกเลิกรายการ" value={`${items.filter(i => i.status === 'cancelled').length} รายการ`} trend="รายการที่ไม่ได้ใช้งาน" trendUp={false} />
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
          customDocumentOptions={['ใบบันทึกต้นทุน', 'อื่นๆ']}
        />

        <div className="w-full">
          <section aria-labelledby="stock-cost-table-heading">
            <SectionTitle as="h2" id="stock-cost-table-heading" className="sr-only">Stock cost table</SectionTitle>
            <DashboardMainTable
              title="รายการประวัติต้นทุนสินค้ารับ"
              subtitle={`Total: ${filteredItems.length} Costs | ${totalVehiclesCount} Vehicles`}
              icon={TbFileDescription}
              isWhiteHeader={true}
              data={paginatedItems}
              onRowClick={onRowClick}
              rowClassName={(item: StockCostItem) =>
                item.status === 'cancelled'
                  ? 'bg-red-50/10 opacity-70 grayscale-[0.2]'
                  : ''
              }
              columns={[
                { header: 'เลขที่ต้นทุน', key: 'cost_code', width: '15%', render: (item) => <BodyText as="span" className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>{item.cost_code}</BodyText> },
                { header: 'เลขที่รับ', key: 'receive_ref_no', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">{item.receive_ref_no}</BodyText> },
                { header: 'วันที่บันทึกรับต้นทุน', key: 'record_date', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">{formatDate(item.record_date)}</BodyText> },
                { header: 'ผู้จำหน่าย', width: '20%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 uppercase truncate max-w-[250px]" title={item.creditor_name}>{item.creditor_name}</BodyText> },
                { header: 'ยอดเงินรวม', align: 'right', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">{(Number(item.total_amount_inc_tax) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} บาท</BodyText> },
                { header: 'จำนวนรถ', align: 'center', width: '10%', render: (item) => <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm whitespace-nowrap">{(item.vehicles || []).length} คัน</BodyText> },
                { header: 'สถานะ', align: 'center', width: '10%', render: (item) => statusBadge(item.status) },
                {
                  header: 'เครื่องมือ', align: 'center', width: '10%',
                  render: (item) => (
                    <div className="flex justify-center gap-2 transition-all">
                      <button
                        onClick={e => { e.stopPropagation(); onEdit(item); }}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${
                          item.status === 'pending'
                            ? 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                            : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 shadow-md'
                        }`}
                        title={item.status === 'pending' ? 'แก้ไขรายการ' : 'ดูรายละเอียด'}
                      >
                        {item.status === 'pending' ? (
                          <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        ) : (
                          <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        )}
                      </button>

                      {item.status !== 'cancelled' && (
                        <button
                          onClick={e => onCancelClick(e, item)}
                          className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-400 hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50 hover:shadow-lg transition-all group/btn"
                          title="ยกเลิกรายการ"
                        >
                          <TbBan className="w-[1.125rem] h-[1.125rem] group-hover/btn:scale-110 transition-transform" />
                        </button>
                      )}
                    </div>
                  )
                }
              ]}
              pagination={{ currentPage, totalItems: filteredItems.length, pageSize, onPageChange, onPageSizeChange: s => { onPageSizeChange(s); onPageChange(1); } }}
            />
          </section>
        </div>
      </div>

      <VoidModal
        open={voidModalOpen}
        onClose={onVoidClose}
        onConfirm={onVoidConfirm}
        docNo={itemToVoid?.cost_code || '-'}
        docType="ใบบันทึกต้นทุนมอเตอร์ไซค์"
        title="ยกเลิกบันทึกต้นทุน"
        requestedBy={userName}
        voidDate={formatDate(new Date().toISOString())}
      />
    </div>
  );
}
