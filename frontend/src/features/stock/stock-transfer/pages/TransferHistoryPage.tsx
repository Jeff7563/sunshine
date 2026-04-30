import { useState, useMemo } from 'react';
import { FaListUl } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileCheck, TbTruck, TbClockHour4 } from 'react-icons/tb';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { InquiryButton, PageHeader, SearchBar, Pagination } from '../../components';
import { formatDate } from '../../utils/formatDate';
import { usePagination } from '../../hooks/usePagination';

const TransferHistoryPage = () => {
  const { items } = useStockTransfer();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredItems = items
    .filter((item) => statusFilter === 'all' || item.status === statusFilter)
    .filter(
      (item) =>
        item.transfer_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.transfer_date.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.from_warehouse_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.to_warehouse_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.vehicles.some((v) => v.chassis_no.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  // Summary cards
  const summary = useMemo(() => {
    const totalTransfers = items.length;
    const totalVehicles = items.reduce((sum, i) => sum + i.vehicles.length, 0);
    const completed = items.filter((i) => i.status === 'completed').length;
    const cancelled = items.filter((i) => i.status === 'cancelled').length;
    return { totalTransfers, totalVehicles, completed, cancelled };
  }, [items]);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-semibold border border-green-200">โอนแล้ว</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-semibold border border-red-200">ยกเลิก</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={TbArrowsTransferDown}
        title="บันทึกการโอนย้ายรถออกจากสาขา"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'การโอนย้ายสต็อก' },
          { label: 'บันทึกการโอนย้ายรถออกจากสาขา', active: true },
        ]}
      />

      {/* Summary Cards (clickable for status filter) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'all' ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-blue-600" /></div>
            <div><p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-1">เอกสารโอนทั้งหมด</p><p className="text-xl font-semibold text-gray-900 tracking-tight">{summary.totalTransfers}</p></div>
          </div>
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><TbTruck className="w-5 h-5 text-purple-600" /></div>
            <div><p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-1">รถที่โอนทั้งหมด</p><p className="text-xl font-semibold text-gray-900 tracking-tight">{summary.totalVehicles} คัน</p></div>
          </div>
        </div>
        <button onClick={() => setStatusFilter('completed')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'completed' ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-green-600" /></div>
            <div><p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-1">โอนแล้ว</p><p className="text-xl font-semibold text-green-600 tracking-tight">{summary.completed}</p></div>
          </div>
        </button>
        <button onClick={() => setStatusFilter('cancelled')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'cancelled' ? 'border-red-400 ring-2 ring-red-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"><TbClockHour4 className="w-5 h-5 text-red-600" /></div>
            <div><p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-1">ยกเลิก</p><p className="text-xl font-semibold text-red-600 tracking-tight">{summary.cancelled}</p></div>
          </div>
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่โอน, คลัง, เลขตัวถัง..." />
        <InquiryButton
          title="สอบถามรายการโอนย้ายออกจากสาขา"
          columns={[
            { key: 'transfer_code', label: 'เลขที่โอน' },
            { key: 'transfer_date', label: 'วันที่โอน' },
            { key: 'from_branch_name', label: 'โอนจากสาขา' },
            { key: 'to_branch_name', label: 'ไปยังสาขา' },
          ]}
          data={items}
          onSelect={() => {}}
        />
      </div>

      {/* Data Table */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 bg-gray-50/10">
          <h3 className="font-semibold flex items-center gap-2 text-gray-800">
            <FaListUl className="text-accent-500 w-4 h-4" /> รายการประวัติโอนย้าย
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-400 text-[11px] uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4 font-semibold">เลขที่โอน</th>
                <th className="px-6 py-4 font-semibold">วันที่</th>
                <th className="px-6 py-4 font-semibold">จากคลัง</th>
                <th className="px-6 py-4 font-semibold">ไปยังคลัง</th>
                <th className="px-6 py-4 font-semibold text-center">จำนวนคัน</th>
                <th className="px-6 py-4 font-semibold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-all border-b border-gray-50 last:border-0">
                    <td className="px-6 py-4 font-semibold text-accent-700">{item.transfer_code}</td>
                    <td className="px-6 py-4 font-medium text-gray-500">{formatDate(item.transfer_date)}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-[13px] font-semibold text-gray-700">{item.from_warehouse_name}</span>
                        <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest">{item.from_branch_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-[13px] font-semibold text-gray-700">{item.to_warehouse_name}</span>
                        <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest">{item.to_branch_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-blue-100">{item.vehicles.length} คัน</span>
                    </td>
                    <td className="px-6 py-4 text-center">{statusBadge(item.status)}</td>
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
    </div>
  );
};

export default TransferHistoryPage;
