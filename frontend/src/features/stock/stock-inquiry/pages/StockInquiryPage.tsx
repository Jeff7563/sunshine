import { useState } from 'react';
import { Alert } from '@/utils/sweetalert';
import { PageHeader, SearchBar, Pagination, SummaryCard, ScrollToTop, DashboardMainTable, ActionSpeedDial } from '@/components';
import { TbSearch } from 'react-icons/tb';
import { useStockInquiry } from '../hooks/useStockInquiry';
import { usePagination } from '../../hooks/usePagination';

const StockInquiryPage = () => {
  const { items } = useStockInquiry();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredItems = items.filter((item) => {
    const matchSearch =
      item.vehicle_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.item_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.chassis_no.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  const statusBadge = (status: string) => {
    const base = "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-sm border whitespace-nowrap";
    switch (status) {
      case 'in_stock': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-100`}>ในสต็อก</span>;
      case 'sold': return <span className={`${base} bg-blue-50 text-blue-600 border-blue-100`}>ขายแล้ว</span>;
      case 'reserved': return <span className={`${base} bg-purple-50 text-purple-600 border-purple-100`}>จอง</span>;
      case 'transferred': return <span className={`${base} bg-orange-50 text-orange-600 border-orange-100`}>โอนย้าย</span>;
      default: return null;
    }
  };

  const inStockCount = items.filter((i) => i.status === 'in_stock').length;
  const soldCount = items.filter((i) => i.status === 'sold').length;
  const reservedCount = items.filter((i) => i.status === 'reserved').length;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbSearch}
        title="สอบถามสต็อก"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'สอบถามสต็อก', active: true },
        ]}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          icon={TbSearch}
          label="All Inventory"
          value={items.length}
          unit="รถทั้งหมด"
          color="orange"
          isActive={statusFilter === 'all'}
          onClick={() => setStatusFilter('all')}
        />
        <SummaryCard
          icon={TbSearch}
          label="Ready to Sell"
          value={inStockCount}
          unit="ในสต็อก"
          color="emerald"
          isActive={statusFilter === 'in_stock'}
          onClick={() => setStatusFilter('in_stock')}
        />
        <SummaryCard
          icon={TbSearch}
          label="Dispatched"
          value={soldCount}
          unit="ขายแล้ว"
          color="blue"
          isActive={statusFilter === 'sold'}
          onClick={() => setStatusFilter('sold')}
        />
        <SummaryCard
          icon={TbSearch}
          label="Reserved"
          value={reservedCount}
          unit="จอง"
          color="purple"
          isActive={statusFilter === 'reserved'}
          onClick={() => setStatusFilter('reserved')}
        />
      </div>



      <DashboardMainTable
        title="รายละเอียดสต็อกรายคัน (Inventory Detail)"
        subtitle="ข้อมูลรถทั้งหมดในสต็อก พร้อมรายละเอียดราคาและคลังที่เก็บ"
        icon={TbSearch}
        headerActions={
          <>
            <div className="bg-gray-900 px-4 py-1.5 rounded-xl border border-gray-800 text-xs font-bold text-orange-500 shadow-inner">
              พบ {filteredItems.length} รายการ
            </div>
            <div className="w-px h-8 bg-gray-800"></div>
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาชื่อรถ, รหัส, เลขตัวถัง..." />
          </>
        }
        data={paginatedItems}
        columns={[
          { header: 'รหัสรถ', key: 'item_code', className: 'text-orange-600 font-bold' },
          { header: 'รถ (ยี่ห้อ/รุ่น)', key: 'vehicle_name' },
          { header: 'เลขตัวถัง', key: 'chassis_no' },
          { header: 'เลขเครื่อง', key: 'engine_no', className: 'text-gray-600' },
          { header: 'สีรถ', key: 'color', className: 'text-gray-700' },
          { header: 'คลังสินค้า', key: 'warehouse_name' },
          { header: 'สาขา', key: 'branch_name', className: 'text-gray-600' },
          { 
            header: 'ราคาทุน (VAT)', 
            align: 'right',
            render: (item) => <span className="text-base font-semibold text-gray-950 tabular-nums">{item.cost_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
          },
          { 
            header: 'ราคาขาย', 
            align: 'right',
            render: (item) => <span className="text-base font-bold text-orange-600 tabular-nums">{item.sell_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
          },
          { header: 'สถานะ', align: 'center', render: (item) => statusBadge(item.status) }
        ]}
        pagination={{
          currentPage,
          totalItems,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize
        }}
      />
      <ScrollToTop />
      <ActionSpeedDial 
        onAction={(action: string) => {
          Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์');
        }} 
      />
    </div>
  );
};

export default StockInquiryPage;
