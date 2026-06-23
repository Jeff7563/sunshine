import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPencil } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription, TbBan, TbSearch, TbRefresh, TbBuildingWarehouse, TbCalendarSearch } from 'react-icons/tb';
import { DashboardMainTable, StatusBadge } from '@/components';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { VoidModal } from '../../../components';
import { useStockCostForm } from '../hooks/useStockCostForm';
import { formatDate } from '../../../utils/formatDate';
import { Alert } from '@/utils/sweetalert';
import type { StockCostItem } from '../types';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const getBadgeStatus = (status: string) => {
  if (status === 'recorded') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

const statusBadge = (status: string) => (
  <StatusBadge status={getBadgeStatus(status)} />
);

const CostHistoryPage = () => {
  const navigate = useNavigate();
  const {
    items, branches,
    searchTerm, setSearchTerm, statusFilter, setStatusFilter,
    requestCancel, setModalOpen, modals, userName
  } = useStockCostForm();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [branchFilter, setBranchFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState<any>({
    mode: 'all',
    from: '',
    to: ''
  });

  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockCostItem | null>(null);

  const handleEdit = (row: StockCostItem) => {
    navigate('/stock/cost', { state: { editItem: row } });
  };

  const handleCancelClick = (e: React.MouseEvent, item: StockCostItem) => {
    e.stopPropagation();

    if (item.status === 'cancelled') {
      Alert.confirm('ลบรายการถาวร?', 'คุณต้องการลบรายการที่ยกเลิกแล้วออกจากระบบ?').then(r => { 
        if (r.isConfirmed) {
          // If we had a delete handler we would call it, but let's just log or notify
          Alert.info('ลบข้อมูล', 'ไม่สามารถลบรายการประวัติถาวรจากหน้านี้ได้');
        } 
      });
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
    branch: branchFilter,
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
    if (changes.branch !== undefined) setBranchFilter(changes.branch);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        ...dateFilterVal,
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
        mode: 'custom'
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setBranchFilter('all');
    setDateFilterVal({ from: null, to: null, mode: 'all' });
  };

  // Perform filtering locally
  const finalFilteredItems = useMemo(() => {
    return items.filter(item => {
      // 1. Search term
      const sTerm = searchTerm.toLowerCase();
      const matchesSearch = item.cost_code.toLowerCase().includes(sTerm) ||
        item.receive_ref_no.toLowerCase().includes(sTerm) ||
        item.creditor_name.toLowerCase().includes(sTerm) ||
        (item.tax_invoice_no || '').toLowerCase().includes(sTerm) ||
        (item.delivery_no || '').toLowerCase().includes(sTerm) ||
        (item.vehicles?.some(v => v.chassis_no.toLowerCase().includes(sTerm)) ?? false);

      // 2. Status filter
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

      // 3. Date filter
      let matchesDate = true;
      if (item.record_date) {
        const rDate = item.record_date.split('T')[0] ?? '';
        if (dateFilterVal.from) {
          matchesDate = matchesDate && rDate >= dateFilterVal.from;
        }
        if (dateFilterVal.to) {
          matchesDate = matchesDate && rDate <= dateFilterVal.to;
        }
      }

      // 4. Branch filter
      let matchesBranch = true;
      if (branchFilter !== 'all') {
        const selectedBranchObj = branches.find(b => b.branch_name === branchFilter);
        if (selectedBranchObj) {
          matchesBranch = item.branch_id === selectedBranchObj.branch_id;
        }
      }

      return matchesSearch && matchesStatus && matchesDate && matchesBranch;
    });
  }, [items, searchTerm, statusFilter, dateFilterVal, branchFilter, branches]);

  const paginatedItems = finalFilteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const totalVehiclesCount = items.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0);
  const totalCostAmount = items.reduce((sum, item) => sum + (item.status === 'recorded' ? (Number(item.total_amount_inc_tax) || 0) : 0), 0);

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

      {/* Metric Cards */}
      <section aria-labelledby="stock-cost-summary-heading" className="space-y-4">
        <SectionTitle as="h2" id="stock-cost-summary-heading" className="sr-only">Stock cost summary</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbCurrencyBaht size={20} />} title="ยอดเงินทุนสะสม" value={`${totalCostAmount.toLocaleString()} บาท`} trend="ยอดรวมสุทธิรวมภาษีซื้อ" trendUp={true} />
          </div>
          <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileDescription size={20} />} title="บิลต้นทุนทั้งหมด" value={`${items.length} รายการ`} trend="จำนวนบิลรับเข้าทั้งหมด" trendUp={false} />
          </div>
          <div onClick={() => setStatusFilter('recorded')} className={`cursor-pointer transition-all ${statusFilter === 'recorded' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbCalendarSearch size={20} />} title="บันทึกสำเร็จ" value={`${items.filter(i => i.status === 'recorded').length} รายการ`} trend="บันทึกต้นทุนเข้าระบบแล้ว" trendUp={true} />
          </div>
          <div onClick={() => setStatusFilter('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBan size={20} />} title="ยกเลิกรายการ" value={`${items.filter(i => i.status === 'cancelled').length} รายการ`} trend="รายการที่ไม่ได้ใช้งาน" trendUp={false} />
          </div>
        </div>
      </section>

      {/* Filters and Table */}
      <div className="flex flex-col gap-4">
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          hideSource={true}
          hideOpenForSale={true}
          customDocumentOptions={['ใบบันทึกต้นทุน', 'อื่นๆ']}
        />

        <div className="w-full">
          <section aria-labelledby="stock-cost-table-heading">
            <SectionTitle as="h2" id="stock-cost-table-heading" className="sr-only">Stock cost table</SectionTitle>
            <DashboardMainTable
              title="รายการประวัติต้นทุนสินค้ารับ"
              subtitle={`Total: ${finalFilteredItems.length} Costs | ${totalVehiclesCount} Vehicles`}
              icon={TbFileDescription}
              isWhiteHeader={true}
              data={paginatedItems}
              onRowClick={(item: StockCostItem) => handleEdit(item)}
              rowClassName={(item: StockCostItem) => 
                item.status === 'cancelled' 
                  ? 'bg-red-50/10 opacity-70 grayscale-[0.2]' 
                  : ''
              }
              columns={[
                { header: 'เลขที่ต้นทุน', key: 'cost_code', width: '15%', render: (item) => <BodyText as="span" className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>{item.cost_code}</BodyText> },
                { header: 'เลขที่ใบรับ', key: 'receive_ref_no', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">{item.receive_ref_no}</BodyText> },
                { header: 'วันที่บันทึก', key: 'record_date', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">{formatDate(item.record_date)}</BodyText> },
                { header: 'ผู้จำหน่าย', width: '20%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 uppercase truncate max-w-[250px]" title={item.creditor_name}>{item.creditor_name}</BodyText> },
                { header: 'ยอดเงินรวม', align: 'right', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">{(Number(item.total_amount_inc_tax) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} บาท</BodyText> },
                { header: 'จำนวนรถ', align: 'center', width: '10%', render: (item) => <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm whitespace-nowrap">{(item.vehicles || []).length} คัน</BodyText> },
                { header: 'สถานะ', align: 'center', width: '10%', render: (item) => statusBadge(item.status) },
                {
                  header: 'เครื่องมือ', align: 'center', width: '10%',
                  render: (item) => (
                    <div className="flex justify-center gap-2 transition-all">
                      <button 
                        onClick={e => { e.stopPropagation(); handleEdit(item); }} 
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
              pagination={{ currentPage, totalItems: finalFilteredItems.length, pageSize, onPageChange: setCurrentPage, onPageSizeChange: s => { setPageSize(s); setCurrentPage(1); } }}
            />
          </section>
        </div>
      </div>

      <VoidModal
        open={voidModalOpen}
        onClose={() => setVoidModalOpen(false)}
        onConfirm={(reason) => {
          if (itemToVoid) {
            requestCancel(itemToVoid.id, reason);
            setVoidModalOpen(false);
            Alert.success('ยกเลิกรายการสำเร็จ');
          }
        }}
        docNo={itemToVoid?.cost_code || '-'}
        docType="ใบบันทึกต้นทุนมอเตอร์ไซค์"
        title="ยกเลิกบันทึกต้นทุน"
        requestedBy={userName}
        voidDate={formatDate(new Date().toISOString())}
      />
    </div>
  );
};

export default CostHistoryPage;
