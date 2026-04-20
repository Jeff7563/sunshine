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
    const pending = items.filter((i) => i.status === 'pending').length;
    return { totalTransfers, totalVehicles, completed, pending };
  }, [items]);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">โอนแล้ว</span>;
      case 'pending': return <span className="px-3 py-1 bg-accent-100 text-accent-600 rounded-full text-xs font-bold">รอโอน</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-bold">ยกเลิก</span>;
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
            <div><p className="text-xs text-gray-400">เอกสารโอนทั้งหมด</p><p className="text-xl font-bold text-gray-900">{summary.totalTransfers}</p></div>
          </div>
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><TbTruck className="w-5 h-5 text-purple-600" /></div>
            <div><p className="text-xs text-gray-400">รถที่โอนทั้งหมด</p><p className="text-xl font-bold text-gray-900">{summary.totalVehicles} คัน</p></div>
          </div>
        </div>
        <button onClick={() => setStatusFilter('completed')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'completed' ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-green-600" /></div>
            <div><p className="text-xs text-gray-400">โอนแล้ว</p><p className="text-xl font-bold text-green-600">{summary.completed}</p></div>
          </div>
        </button>
        <button onClick={() => setStatusFilter('pending')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'pending' ? 'border-accent-400 ring-2 ring-accent-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-50 flex items-center justify-center"><TbClockHour4 className="w-5 h-5 text-accent-600" /></div>
            <div><p className="text-xs text-gray-400">รอโอน</p><p className="text-xl font-bold text-accent-600">{summary.pending}</p></div>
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
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-accent-500 w-4 h-4" />รายการประวัติโอนย้าย
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">เลขที่โอน</th>
                <th className="px-6 py-4 font-bold">วันที่</th>
                <th className="px-6 py-4 font-bold">จากคลัง</th>
                <th className="px-6 py-4 font-bold">ไปยังคลัง</th>
                <th className="px-6 py-4 font-bold">ผู้อนุมัติ</th>
                <th className="px-6 py-4 font-bold text-center">จำนวนคัน</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-accent-50/30 transition-all">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.transfer_code}</td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(item.transfer_date)}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>
                        <p className="font-medium">{item.from_warehouse_name}</p>
                        <p className="text-xs text-gray-400">{item.from_branch_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>
                        <p className="font-medium">{item.to_warehouse_name}</p>
                        <p className="text-xs text-gray-400">{item.to_branch_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{item.approver}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">{item.vehicles.length} คัน</span>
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
