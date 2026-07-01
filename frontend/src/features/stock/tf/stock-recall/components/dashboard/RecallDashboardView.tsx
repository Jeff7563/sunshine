import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPencil } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbCalendarSearch, TbBan, TbRefresh, TbArrowBackUp, TbSearch } from 'react-icons/tb';
import { DashboardMainTable, ScrollToTop } from '@/components';
import { VoidModal, ActionSpeedDial } from '@/features/stock/components';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import type { RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';
import type { SalesDashboardFilters } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';

interface RecallDashboardViewProps {
  recallHistory: RecallHistoryItem[];
  filteredHistoryItems: RecallHistoryItem[];
  paginatedHistory: RecallHistoryItem[];
  historyPage: number;
  setHistoryPage: (page: number) => void;
  historyPageSize: number;
  setHistoryPageSize: (size: number) => void;
  searchTerm: string;
  statusFilter: string;
  dateFilterVal: { from: string | null; to: string | null; mode: 'all' | 'custom' };
  setStatusFilter: (status: string) => void;
  handleFilterChange: (changes: Partial<SalesDashboardFilters>) => void;
  handleResetFilters: () => void;
  fetchItems: () => void;
  scrollRef: React.RefObject<HTMLDivElement>;
  modals: { void: boolean };
  setModal: (key: 'void', open: boolean) => void;
  itemToVoid: string | null;
  setItemToVoid: (value: string | null) => void;
  handleVoid: (remark: string) => void;
  userName: string;
  today: string;
}

const docStatusBadge = (status: string) => {
  const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase shadow-sm border whitespace-nowrap";
  if (status === 'completed') return <BodyText as="span" className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200 px-4 py-1.5`}>✓ ปิดงาน (HQ)</BodyText>;
  if (status === 'branch_acknowledged') return <BodyText as="span" className={`${base} bg-blue-50 text-blue-600 border-blue-200 px-4 py-1.5`}>สาขารับทราบแล้ว</BodyText>;
  if (status === 'hq_requested') return <BodyText as="span" className={`${base} bg-amber-50 text-amber-600 border-amber-200 px-4 py-1.5`}>HQ เรียกเก็บ</BodyText>;
  return <BodyText as="span" className={`${base} bg-gray-50 text-gray-400 border-gray-200 px-4 py-1.5`}>ยกเลิก</BodyText>;
};

const RecallDashboardView: React.FC<RecallDashboardViewProps> = ({
  recallHistory,
  filteredHistoryItems,
  paginatedHistory,
  historyPage,
  setHistoryPage,
  historyPageSize,
  setHistoryPageSize,
  searchTerm,
  statusFilter,
  dateFilterVal,
  setStatusFilter,
  handleFilterChange,
  handleResetFilters,
  fetchItems,
  scrollRef,
  modals,
  setModal,
  itemToVoid,
  setItemToVoid,
  handleVoid,
  userName,
  today
}) => {
  const navigate = useNavigate();
  const totalVehicles = recallHistory.reduce((sum: number, item: RecallHistoryItem) => sum + (item.total_vehicles || 0), 0);

  const filters: SalesDashboardFilters = {
    searchTerm,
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

  return (
    <div className="space-y-6 p-8 relative min-h-0 bg-white">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">ประวัติการเรียกเก็บรถเข้าสำนักงานใหญ่</SectionTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Stock Recall</BodyText>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองบิลเรียกเก็บรถเข้าสำนักงานใหญ่ทั้งหมด</BodyText>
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
      <section aria-labelledby="stock-dashboard-summary-heading" className="space-y-4">
        <SectionTitle as="h2" id="stock-dashboard-summary-heading" className="sr-only">Stock dashboard summary</SectionTitle>
        <div className={`grid grid-cols-1 ${statusFilter === 'all' ? 'md:grid-cols-3 xl:grid-cols-3' : 'md:grid-cols-1 xl:grid-cols-1'} gap-6`}>
          {(statusFilter === 'all' || statusFilter === 'hq_requested') && (
            <div onClick={() => setStatusFilter(statusFilter === 'hq_requested' ? 'all' : 'hq_requested')} className="cursor-pointer transition-all">
              <MetricCard 
                icon={<TbFileDescription size={20} />} 
                title="HQ เรียกเก็บ" 
                value={`${recallHistory.filter(i => i.status === 'hq_requested').length} รายการ`} 
                trend="รอสาขารับทราบ" 
                trendUp={false} 
              />
            </div>
          )}
          {(statusFilter === 'all' || statusFilter === 'branch_acknowledged') && (
            <div onClick={() => setStatusFilter(statusFilter === 'branch_acknowledged' ? 'all' : 'branch_acknowledged')} className="cursor-pointer transition-all">
              <MetricCard 
                icon={<TbBuildingWarehouse size={20} />} 
                title="สาขารับทราบแล้ว" 
                value={`${recallHistory.filter(i => i.status === 'branch_acknowledged').length} รายการ`} 
                trend="กำลังเตรียมรถโอนกลับ" 
                trendUp={true} 
              />
            </div>
          )}
          {(statusFilter === 'all' || statusFilter === 'completed') && (
            <div onClick={() => setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed')} className="cursor-pointer transition-all">
              <MetricCard 
                icon={<TbCalendarSearch size={20} />} 
                title="ปิดงาน (HQ)" 
                value={`${recallHistory.filter(i => i.status === 'completed').length} รายการ`} 
                trend="รับรถเข้าสต็อก สนง. ใหญ่สำเร็จ" 
                trendUp={true} 
              />
            </div>
          )}
        </div>
      </section>

      <div className="flex flex-col gap-4">
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          hideSource={true}
          hideOpenForSale={true}
          customDocumentOptions={['ใบเรียกเก็บรถ', 'อื่นๆ']}
          customStatusOptions={[
            { value: 'all', label: 'ทั้งหมด' },
            { value: 'hq_requested', label: 'HQ เรียกเก็บ' },
            { value: 'branch_acknowledged', label: 'สาขารับทราบแล้ว' },
            { value: 'completed', label: 'ปิดงาน (HQ)' },
            { value: 'cancelled', label: 'ยกเลิก' },
          ]}
          searchPlaceholder="ค้นหาเลขที่ใบเรียกเก็บ..."
        />

        <div className="w-full">
          <section aria-labelledby="stock-dashboard-table-heading">
            <SectionTitle as="h2" id="stock-dashboard-table-heading" className="sr-only">Stock dashboard table</SectionTitle>
            <DashboardMainTable
              title="รายการประวัติการเรียกเก็บรถ"
              subtitle={`Total: ${recallHistory.length} Transactions | ${totalVehicles} Vehicles`}
              icon={TbArrowBackUp}
              isWhiteHeader={true}
              data={paginatedHistory}
              onRowClick={(item: RecallHistoryItem) => navigate('/stock/recall', { state: { editItem: item } })}
              rowClassName={(item: RecallHistoryItem) => 
                item.status === 'cancelled' ? 'bg-red-50/10 opacity-70 grayscale-[0.2]' : ''
              }
              columns={[
                { 
                  header: 'เลขที่ใบเรียกเก็บ', 
                  key: 'recall_no', 
                  width: '15%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => <BodyText as="span" className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>{item.recall_no}</BodyText> 
                },
                { 
                  header: 'วันที่เรียกเก็บ', 
                  key: 'recall_date', 
                  width: '15%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">{item.recall_date}</BodyText> 
                },
                { 
                  header: 'สาขาที่โอนออก', 
                  key: 'from_branch_name', 
                  width: '25%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">{item.from_branch_name}</BodyText> 
                },
                { 
                  header: 'ผู้ทำรายการ', 
                  width: '20%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => (
                    <div className="flex flex-col">
                      <BodyText as="span" className={`text-sm font-medium ${item.status === 'cancelled' ? 'text-gray-400' : 'text-gray-950'}`}>{item.created_by}</BodyText>
                      <BodyText as="span" className="text-xs font-medium text-gray-400 uppercase">STAFF</BodyText>
                    </div>
                  ) 
                },
                { 
                  header: 'จำนวนรถ', 
                  align: 'center', 
                  width: '10%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm whitespace-nowrap">{item.total_vehicles} คัน</BodyText> 
                },
                { 
                  header: 'สถานะ', 
                  align: 'center', 
                  width: '10%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', 
                  render: (item) => docStatusBadge(item.status) 
                },
                {
                  header: 'เครื่องมือ', 
                  align: 'center', 
                  width: '10%', 
                  headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
                  render: (item) => (
                    <div className="flex justify-center gap-2 transition-all">
                      <button 
                        onClick={e => { e.stopPropagation(); navigate('/stock/recall', { state: { editItem: item } }); }} 
                        className="w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn bg-slate-900 border-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 shadow-md"
                        title={item.status === 'cancelled' ? 'ดูรายละเอียด (ยกเลิกแล้ว)' : 'แก้ไข/ดูข้อมูล'}
                      >
                        {item.status === 'cancelled' ? (
                          <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        ) : (
                          <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        )}
                      </button>
                      {item.status !== 'cancelled' && (
                        <button 
                          onClick={e => { e.stopPropagation(); setItemToVoid(item.recall_no); setModal('void', true); }} 
                          className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-400 hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50 hover:shadow-lg transition-all group/btn" 
                          title="ปิดใบเรียกเก็บ (Void)"
                        >
                          <TbBan className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        </button>
                      )}
                    </div>
                  )
                }
              ]}
              pagination={{ 
                currentPage: historyPage, 
                totalItems: filteredHistoryItems.length, 
                pageSize: historyPageSize, 
                onPageChange: setHistoryPage, 
                onPageSizeChange: size => { setHistoryPageSize(size); setHistoryPage(1); } 
              }}
            />
          </section>
        </div>
      </div>

      <VoidModal 
        open={modals.void} 
        onClose={() => { setModal('void', false); setItemToVoid(null); }} 
        onConfirm={handleVoid} 
        docNo={itemToVoid || ''} 
        docType="ใบเรียกเก็บรถ" 
        title="ปิดใบเรียกเก็บ" 
        requestedBy={userName} 
        voidDate={today} 
      />
      <ScrollToTop containerRef={scrollRef} />
      <ActionSpeedDial onAction={() => {}} />
    </div>
  );
};

export default RecallDashboardView;
