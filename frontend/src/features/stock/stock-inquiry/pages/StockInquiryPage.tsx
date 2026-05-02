import { useState } from 'react';
import { ScrollToTop } from '../../components';
import { TbSearch } from 'react-icons/tb';
import { useStockInquiry } from '../hooks/useStockInquiry';
import { PageHeader, SearchBar, Pagination } from '../../components';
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

      {/* Summary Cards (clickable for status filter) */}
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <button onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-3xl border p-8 text-left transition-all group ${statusFilter === 'all' ? 'border-orange-500 shadow-xl shadow-orange-200/40' : 'border-gray-100 hover:border-gray-300 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl transition-all ${statusFilter === 'all' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200/50' : 'bg-gray-50 text-gray-400 group-hover:bg-orange-50 group-hover:text-orange-500'}`}>
               <TbSearch size={24} />
            </div>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">All Inventory</span>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">รถทั้งหมด</p>
          <p className="text-3xl font-bold text-gray-900 mt-1 tabular-nums">{items.length}</p>
        </button>

        <button onClick={() => setStatusFilter('in_stock')}
          className={`bg-white rounded-3xl border p-8 text-left transition-all group ${statusFilter === 'in_stock' ? 'border-emerald-500 shadow-xl shadow-emerald-100/40' : 'border-gray-100 hover:border-gray-300 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl transition-all ${statusFilter === 'in_stock' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200/50' : 'bg-gray-50 text-gray-400 group-hover:bg-emerald-50 group-hover:text-emerald-500'}`}>
               <TbSearch size={24} />
            </div>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">Ready to Sell</span>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">ในสต็อก</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1 tabular-nums">{inStockCount}</p>
        </button>

        <button onClick={() => setStatusFilter('sold')}
          className={`bg-white rounded-3xl border p-8 text-left transition-all group ${statusFilter === 'sold' ? 'border-blue-500 shadow-xl shadow-blue-100/40' : 'border-gray-100 hover:border-gray-300 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl transition-all ${statusFilter === 'sold' ? 'bg-blue-500 text-white shadow-lg shadow-blue-200/50' : 'bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-500'}`}>
               <TbSearch size={24} />
            </div>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">Dispatched</span>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">ขายแล้ว</p>
          <p className="text-3xl font-bold text-blue-600 mt-1 tabular-nums">{soldCount}</p>
        </button>

        <button onClick={() => setStatusFilter('reserved')}
          className={`bg-white rounded-3xl border p-8 text-left transition-all group ${statusFilter === 'reserved' ? 'border-purple-500 shadow-xl shadow-purple-100/40' : 'border-gray-100 hover:border-gray-300 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl transition-all ${statusFilter === 'reserved' ? 'bg-purple-500 text-white shadow-lg shadow-purple-200/50' : 'bg-gray-50 text-gray-400 group-hover:bg-purple-50 group-hover:text-purple-500'}`}>
               <TbSearch size={24} />
            </div>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">Reserved</span>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">จอง</p>
          <p className="text-3xl font-bold text-purple-600 mt-1 tabular-nums">{reservedCount}</p>
        </button>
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
                <th className="px-6 py-4">ยี่ห้อ / รุ่น</th>
                <th className="px-6 py-4">เลขตัวถัง / เลขเครื่อง</th>
                <th className="px-6 py-4">สีรถ</th>
                <th className="px-6 py-4">คลังสินค้า / สาขา</th>
                <th className="px-6 py-4 text-right">ราคาทุน (VAT)</th>
                <th className="px-6 py-4 text-right">ราคาขาย</th>
                <th className="px-6 py-4 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">
                    ไม่พบข้อมูลรถในสต็อก
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/30 transition-all group border-b border-gray-50 last:border-0 cursor-pointer">
                    <td className="px-6 py-6 font-bold text-orange-600 font-mono tracking-tight text-[15px]">{item.item_code}</td>
                    <td className="px-6 py-6 font-bold text-gray-800 text-[14px]">{item.vehicle_name}</td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-700 text-[13px]">{item.chassis_no}</span>
                        <span className="text-[10px] font-bold text-gray-400 mt-0.5">{item.engine_no}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6 font-bold text-gray-600 text-[13px]">{item.color}</td>
                    <td className="px-6 py-6">
                       <div className="flex flex-col">
                        <span className="font-bold text-gray-700 text-[13px]">{item.warehouse_name}</span>
                        <span className="text-[10px] font-bold text-gray-400 mt-0.5">{item.branch_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-right">
                      <span className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[13px] font-bold border border-gray-200 shadow-sm tabular-nums">
                        {item.cost_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-6 text-right font-bold text-orange-600 tabular-nums text-[14px]">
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
