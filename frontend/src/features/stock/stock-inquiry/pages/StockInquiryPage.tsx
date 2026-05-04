import { useState } from 'react';
import { PageHeader, SearchBar, Pagination, SummaryCard, ScrollToTop } from '../../components';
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

      {/* Search */}
      <div className="flex items-center gap-4">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาชื่อรถ, รหัส, เลขตัวถัง..." />
      </div>

      {/* Table */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-orange-500">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
              <TbSearch size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">รายละเอียดสต็อกรายคัน (Inventory Detail)</h3>
              <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">ข้อมูลรถทั้งหมดในสต็อก พร้อมรายละเอียดราคาและคลังที่เก็บ</p>
            </div>
          </div>
          <div className="bg-gray-900 px-4 py-1.5 rounded-xl border border-gray-800 text-xs font-bold text-orange-500 shadow-inner">
            พบ {filteredItems.length} รายการ
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                <th className="px-6 py-4">รหัสรถ</th>
                <th className="px-6 py-4">รถ (ยี่ห้อ/รุ่น)</th>
                <th className="px-6 py-4">เลขตัวถัง</th>
                <th className="px-6 py-4">เลขเครื่อง</th>
                <th className="px-6 py-4">สีรถ</th>
                <th className="px-6 py-4">คลังสินค้า</th>
                <th className="px-6 py-4">สาขา</th>
                <th className="px-6 py-4 text-right">ราคาทุน (VAT)</th>
                <th className="px-6 py-4 text-right">ราคาขาย</th>
                <th className="px-6 py-4 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">
                    ไม่พบข้อมูลรถในสต็อก
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/30 transition-all group border-b border-gray-50 last:border-0 cursor-pointer">
                    <td className="px-6 py-6 text-base font-semibold text-orange-600 tracking-tight">{item.item_code}</td>
                    <td className="px-6 py-6 text-base font-semibold text-gray-800">{item.vehicle_name}</td>
                    <td className="px-6 py-6 text-base font-semibold text-gray-700">{item.chassis_no}</td>
                    <td className="px-6 py-6 text-base font-semibold text-gray-500">{item.engine_no}</td>
                    <td className="px-6 py-6 text-base font-semibold text-gray-600">{item.color}</td>
                    <td className="px-6 py-6 text-base font-semibold text-gray-700">{item.warehouse_name}</td>
                    <td className="px-6 py-6 text-base font-semibold text-gray-500">{item.branch_name}</td>
                    <td className="px-6 py-6 text-right">
                      <span className="text-base font-semibold text-gray-700 tabular-nums">
                        {item.cost_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-6 text-right text-base font-semibold text-orange-600 tabular-nums">
                      {item.sell_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-6 text-center">{statusBadge(item.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </section>
      <ScrollToTop />
    </div>
  );
};

export default StockInquiryPage;
