import { useState, useMemo } from 'react';
import { FaListUl } from 'react-icons/fa6';
import { TbTools, TbFileCheck, TbCurrencyBaht, TbClockHour4 } from 'react-icons/tb';
import { useStockRepair } from '../hooks/useStockRepair';
import { InquiryButton, PageHeader, SearchBar, Pagination } from '../../components';
import { formatDate } from '../../utils/formatDate';
import { usePagination } from '../../hooks/usePagination';

const RepairHistoryPage = () => {
  const { items } = useStockRepair();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredItems = items
    .filter((item) => statusFilter === 'all' || item.status === statusFilter)
    .filter(
      (item) =>
        item.repair_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.chassis_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.brand.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  const summary = useMemo(() => ({
    total: items.length,
    totalCost: items.reduce((s, i) => s + i.total_cost, 0),
    completed: items.filter((i) => i.status === 'completed').length,
    pending: items.filter((i) => i.status === 'pending').length + items.filter((i) => i.status === 'in_progress').length,
  }), [items]);

  const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });

  const statusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">เสร็จแล้ว</span>;
      case 'in_progress': return <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold">กำลังดำเนินการ</span>;
      case 'pending': return <span className="px-3 py-1 bg-accent-100 text-accent-600 rounded-full text-xs font-bold">รอดำเนินการ</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={TbTools}
        title="สอบถามรายการซ่อมแต่ละคัน"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'บันทึกต้นทุนค่าซ่อมรถ' },
          { label: 'สอบถามรายการซ่อมแต่ละคัน', active: true },
        ]}
      />

      {/* Summary Cards (clickable for status filter) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'all' ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-blue-600" /></div>
            <div><p className="text-xs text-gray-400">เอกสารซ่อมทั้งหมด</p><p className="text-xl font-bold text-gray-900">{summary.total}</p></div>
          </div>
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><TbCurrencyBaht className="w-5 h-5 text-purple-600" /></div>
            <div><p className="text-xs text-gray-400">ค่าซ่อมรวม</p><p className="text-xl font-bold text-gray-900">{fmt(summary.totalCost)}</p></div>
          </div>
        </div>
        <button onClick={() => setStatusFilter('completed')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'completed' ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-green-600" /></div>
            <div><p className="text-xs text-gray-400">เสร็จแล้ว</p><p className="text-xl font-bold text-green-600">{summary.completed}</p></div>
          </div>
        </button>
        <button onClick={() => setStatusFilter('pending')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'pending' ? 'border-accent-400 ring-2 ring-accent-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-50 flex items-center justify-center"><TbClockHour4 className="w-5 h-5 text-accent-600" /></div>
            <div><p className="text-xs text-gray-400">รอดำเนินการ</p><p className="text-xl font-bold text-accent-600">{summary.pending}</p></div>
          </div>
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัสซ่อม, เลขตัวถัง, ยี่ห้อ..." />
        <InquiryButton
          title="สอบถามรายการซ่อมแต่ละคัน"
          columns={[
            { key: 'chassis_no', label: 'เลขตัวถัง' },
            { key: 'engine_no', label: 'เลขเครื่อง' },
            { key: 'brand', label: 'ยี่ห้อ' },
            { key: 'model', label: 'รุ่นรถ' },
            { key: 'color', label: 'สี' },
            { key: 'mechanic_code', label: 'รหัสช่าง' },
            { key: 'repair_code', label: 'รหัสซ่อม' },
            { key: 'status', label: 'สถานะ' },
          ]}
          data={items}
          onSelect={() => {}}
        />
      </div>

      {/* Data Table */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-accent-500 w-4 h-4" />ประวัติการซ่อม/แต่ง
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">รหัสซ่อม</th>
                <th className="px-6 py-4 font-bold">เลขตัวถัง</th>
                <th className="px-6 py-4 font-bold">ยี่ห้อ/รุ่น</th>
                <th className="px-6 py-4 font-bold">ช่างซ่อม</th>
                <th className="px-6 py-4 font-bold text-center">จำนวนรายการ</th>
                <th className="px-6 py-4 font-bold text-right">ค่าใช้จ่ายรวม</th>
                <th className="px-6 py-4 font-bold">วันที่</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-accent-50/30 transition-all">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.repair_code}</td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-600">{item.chassis_no}</td>
                    <td className="px-6 py-4 text-gray-600">{item.brand} {item.model}</td>
                    <td className="px-6 py-4 text-gray-600">{item.mechanic_code}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full text-xs font-bold">{item.repair_items.length} รายการ</span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">{fmt(item.total_cost)}</td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(item.repair_date)}</td>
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

export default RepairHistoryPage;
