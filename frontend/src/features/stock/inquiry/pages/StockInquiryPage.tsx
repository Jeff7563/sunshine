import { useState } from 'react';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import { TbSearch } from 'react-icons/tb';
import { useStockInquiry } from '../hooks/useStockInquiry';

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

  const statusBadge = (status: string) => {
    switch (status) {
      case 'in_stock': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">ในสต๊อก</span>;
      case 'sold': return <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold">ขายแล้ว</span>;
      case 'reserved': return <span className="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-xs font-bold">จอง</span>;
      case 'transferred': return <span className="px-3 py-1 bg-primary-100 text-primary-600 rounded-full text-xs font-bold">โอนย้าย</span>;
      default: return null;
    }
  };

  const inStockCount = items.filter((i) => i.status === 'in_stock').length;
  const soldCount = items.filter((i) => i.status === 'sold').length;
  const reservedCount = items.filter((i) => i.status === 'reserved').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <TbSearch className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">สอบถามสต๊อก</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span><span>/</span>
            <span className="text-primary-500 font-semibold">สอบถามสต๊อก</span>
          </nav>
        </div>
      </div>

      {/* Summary Cards (clickable for status filter) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'all' ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <p className="text-sm text-gray-500">ทั้งหมด</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{items.length}</p>
        </button>
        <button onClick={() => setStatusFilter('in_stock')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'in_stock' ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <p className="text-sm text-gray-500">ในสต๊อก</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{inStockCount}</p>
        </button>
        <button onClick={() => setStatusFilter('sold')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'sold' ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <p className="text-sm text-gray-500">ขายแล้ว</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{soldCount}</p>
        </button>
        <button onClick={() => setStatusFilter('reserved')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'reserved' ? 'border-purple-400 ring-2 ring-purple-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <p className="text-sm text-gray-500">จอง</p>
          <p className="text-2xl font-bold text-purple-600 mt-1">{reservedCount}</p>
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <input type="text" placeholder="ค้นหาชื่อรถ, รหัส, เลขตัวถัง..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-400 rounded-full text-sm w-80 transition-all outline-none border" />
          <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        </div>
      </div>

      {/* Table */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">รหัส</th>
                <th className="px-6 py-4 font-bold">ชื่อรถ</th>
                <th className="px-6 py-4 font-bold">เลขตัวถัง</th>
                <th className="px-6 py-4 font-bold">เลขเครื่อง</th>
                <th className="px-6 py-4 font-bold">สี</th>
                <th className="px-6 py-4 font-bold">คลัง</th>
                <th className="px-6 py-4 font-bold">สาขา</th>
                <th className="px-6 py-4 font-bold text-right">ราคาทุน</th>
                <th className="px-6 py-4 font-bold text-right">ราคาขาย</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={10} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-primary-50/30 transition-all">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.item_code}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.vehicle_name}</td>
                    <td className="px-6 py-4 text-gray-500 font-mono text-xs">{item.chassis_no}</td>
                    <td className="px-6 py-4 text-gray-500 font-mono text-xs">{item.engine_no}</td>
                    <td className="px-6 py-4 text-gray-600">{item.color}</td>
                    <td className="px-6 py-4 text-gray-600">{item.warehouse_name}</td>
                    <td className="px-6 py-4 text-gray-600">{item.branch_name}</td>
                    <td className="px-6 py-4 text-right text-gray-600">{item.cost_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4 text-right text-gray-600">{item.sell_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4 text-center">{statusBadge(item.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default StockInquiryPage;
