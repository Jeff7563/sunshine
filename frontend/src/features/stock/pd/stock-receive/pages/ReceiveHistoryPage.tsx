import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPencil } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbBan, TbSearch, TbCalendarSearch, TbRefresh } from 'react-icons/tb';
import { DashboardMainTable, StatusBadge } from '@/components';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { VoidModal } from '@/features/stock/components';
import { useStockReceiveForm } from '../hooks/useStockReceiveForm';
import { formatDate } from '@/utils/format';
import { Alert } from '@/utils/sweetalert';
import type { StockReceiveItem } from '../types';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';
import { useGlobalPresence } from '@/regionAPI/presence/hook';

const getBadgeStatus = (status: string) => {
  if (status === 'received') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

const ReceiveHistoryPage = () => {
  const navigate = useNavigate();
  const {
    items, filteredItems, searchTerm, setSearchTerm,
    statusFilter, setStatusFilter, dateFilterVal, setDateFilterVal,
    handleDelete, handleCancelRequest, userName, fetchItems
  } = useStockReceiveForm();

  const globalActive = useGlobalPresence();

  const statusBadge = (item: StockReceiveItem) => {
    const activeUsersOnItem = globalActive[item.receive_id] || [];
    const editingUser = activeUsersOnItem.find(u => u.status === 'editing');
    
    if (editingUser) {
      return <StatusBadge status="pending" label={`กำลังแก้ไขโดย [${editingUser.name}]`} />;
    }

    const label = item.status === 'pending' ? 'รอดำเนินการ' :
                  item.status === 'received' ? 'รับเข้าสต็อกแล้ว' :
                  item.status === 'cancelled' ? 'ยกเลิก' : item.status;
    return <StatusBadge status={getBadgeStatus(item.status)} label={label} />;
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockReceiveItem | null>(null);

  useEffect(() => {
    fetchItems(statusFilter);
  }, [fetchItems, statusFilter]);

  const totalVehicles = items.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0);
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleEdit = (row: StockReceiveItem) => {
    navigate('/stock/receive', { state: { editItem: row } });
  };

  const handleCancelClick = (e: React.MouseEvent, item: StockReceiveItem) => {
    e.stopPropagation();

    if (item.status === 'cancelled') {
      Alert.confirm('ลบรายการถาวร?', 'คุณต้องการลบรายการที่ยกเลิกแล้วออกจากระบบ?').then(r => { if (r.isConfirmed) handleDelete(item.id); });
      return;
    }

    const hasSoldVehicle = (item.vehicles || []).some(v => !!v.contract_no);
    if (hasSoldVehicle) {
      Alert.error('ไม่สามารถยกเลิกได้', 'ใบรับรถนี้มีรถบางคันที่ถูกเปิดสัญญาขายไปแล้ว จึงไม่สามารถยกเลิกได้');
      return;
    }

    setItemToVoid(item);
    setVoidModalOpen(true);
  };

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
    if (changes.status !== undefined) setStatusFilter(changes.status as any);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        ...dateFilterVal,
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
        mode: 'range'
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFilterVal({ from: undefined, to: undefined, mode: 'all' });
  };

  return (
    <div className="space-y-6 p-8 relative min-h-0 bg-white">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">ประวัติการรับสินค้าเข้าสต็อก</SectionTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Stock Receive</BodyText>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองบิลรับรถเข้าสต็อกทั้งหมด</BodyText>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => fetchItems(statusFilter)}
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBuildingWarehouse size={20} />} title="รถใหม่ในสต็อก" value={`${totalVehicles} คัน`} trend="ตรวจสอบความถูกต้องและสภาพรถ" trendUp={true} />
          </div>
          <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileDescription size={20} />} title="บิลรับรถทั้งหมด" value={`${items.length} รายการ`} trend="รออนุมัติหรือตรวจสอบ" trendUp={false} />
          </div>
          <div onClick={() => setStatusFilter('received')} className={`cursor-pointer transition-all ${statusFilter === 'received' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbCalendarSearch size={20} />} title="ยืนยันการรับแล้ว" value={`${items.filter(i => i.status === 'received').length} รายการ`} trend="นำเข้าสต็อกเรียบร้อย" trendUp={true} />
          </div>
          <div onClick={() => setStatusFilter('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBan size={20} />} title="ยกเลิกรายการ" value={`${items.filter(i => i.status === 'cancelled').length} รายการ`} trend="รายการที่ไม่ใช้งาน" trendUp={false} />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        {/* The requested FilterPanel */}
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          hideSource={true}
          hideOpenForSale={true}
          customDocumentOptions={['ใบรับรถเข้าสต็อก', 'อื่นๆ']}
        />

        <div className="w-full">
          <section aria-labelledby="stock-dashboard-table-heading">
            <SectionTitle as="h2" id="stock-dashboard-table-heading" className="sr-only">Stock dashboard table</SectionTitle>
            <DashboardMainTable
              title="รายการประวัติรับรถ"
              subtitle={`Total: ${items.length} Receipts | ${totalVehicles} Vehicles`}
              icon={TbFileDescription}
              isWhiteHeader={true}
              data={paginatedItems}
              onRowClick={(item: StockReceiveItem) => handleEdit(item)}
              rowClassName={(item: StockReceiveItem) => 
                item.status === 'cancelled' 
                  ? 'bg-red-50/10 opacity-70 grayscale-[0.2]' 
                  : ''
              }
              columns={[
                { header: 'เลขที่ใบรับ', key: 'receive_id', width: '15%', headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', render: (item) => <BodyText as="span" className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>{item.receive_id}</BodyText> },
                { header: 'วันที่รับ', key: 'receive_date', width: '15%', headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">{formatDate(item.receive_date)}</BodyText> },
                { header: 'เลขที่ใบส่ง', key: 'delivery_no', width: '15%', headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">{item.delivery_no || '-'}</BodyText> },
                { header: 'ผู้จำหน่าย', width: '25%', headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 uppercase truncate max-w-[300px]" title={item.creditor_name}>{item.creditor_name}</BodyText> },
                { header: 'จำนวนรถ', align: 'center', width: '10%', headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', render: (item) => <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm whitespace-nowrap">{(item.vehicles || []).length} คัน</BodyText> },
                { header: 'สถานะ', align: 'center', width: '10%', headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3', render: (item) => statusBadge(item) },
                {
                  header: 'เครื่องมือ', align: 'center', width: '10%', headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
                  render: (item) => (
                    <div className="flex justify-center gap-2 transition-all">
                      <button 
                        onClick={e => { e.stopPropagation(); handleEdit(item); }} 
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
                          onClick={e => handleCancelClick(e, item)} 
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
              pagination={{ currentPage, totalItems: filteredItems.length, pageSize, onPageChange: setCurrentPage, onPageSizeChange: s => { setPageSize(s); setCurrentPage(1); } }}
            />
          </section>
        </div>
      </div>

      <VoidModal
        open={voidModalOpen}
        onClose={() => setVoidModalOpen(false)}
        onConfirm={(reason) => {
          if (itemToVoid) {
            handleCancelRequest(itemToVoid.id, reason);
            setVoidModalOpen(false);
          }
        }}
        docNo={itemToVoid?.receive_id || '-'}
        docType="ใบรับรถเข้าสต็อก"
        title="ยกเลิกใบรับสินค้า"
        requestedBy={userName}
        voidDate={formatDate(new Date().toISOString())}
      />
    </div>
  );
};

export default ReceiveHistoryPage;
