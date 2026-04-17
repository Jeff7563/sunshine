import { useState } from 'react';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import { TbTruckDelivery } from 'react-icons/tb';
import { useStockReceive } from '../hooks/useStockReceive';
import { formatDate } from '../../utils/formatDate';

const ReceiveHistoryPage = () => {
  const { items } = useStockReceive();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredItems = items.filter((item) => {
    const matchSearch =
      item.receive_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.delivery_no.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusBadge = (status: string) => {
    switch (status) {
      case 'received': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">รับแล้ว</span>;
      case 'pending': return <span className="px-3 py-1 bg-primary-100 text-primary-600 rounded-full text-xs font-bold">รอรับ</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-bold">ยกเลิก</span>;
      default: return <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  const totalVehicles = filteredItems.reduce((sum, item) => sum + item.vehicles.length, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <TbTruckDelivery className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">ประวัติการรับรถ</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span><span>/</span><span>รับรถเข้า</span><span>/</span>
            <span className="text-primary-500 font-semibold">ประวัติการรับรถ</span>
          </nav>
        </div>
      </div>

      {/* Summary Cards (clickable for status filter) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'all' ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <p className="text-sm text-gray-500">ใบรับทั้งหมด</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{items.length}</p>
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-sm text-gray-500">รถทั้งหมด</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{items.reduce((s, i) => s + i.vehicles.length, 0)} คัน</p>
        </div>
        <button onClick={() => setStatusFilter('received')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'received' ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <p className="text-sm text-gray-500">รับแล้ว</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{items.filter((i) => i.status === 'received').length}</p>
        </button>
        <button onClick={() => setStatusFilter('pending')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'pending' ? 'border-primary-400 ring-2 ring-primary-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <p className="text-sm text-gray-500">รอรับ</p>
          <p className="text-2xl font-bold text-primary-600 mt-1">{items.filter((i) => i.status === 'pending').length}</p>
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <input type="text" placeholder="ค้นหาเลขที่รับ, เจ้าหนี้, เลขที่ใบส่ง..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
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
                <th className="px-6 py-4 font-bold">เลขที่รับ</th>
                <th className="px-6 py-4 font-bold">วันที่รับ</th>
                <th className="px-6 py-4 font-bold">สาขา</th>
                <th className="px-6 py-4 font-bold">เจ้าหนี้</th>
                <th className="px-6 py-4 font-bold">เลขที่ใบส่ง</th>
                <th className="px-6 py-4 font-bold">คลัง</th>
                <th className="px-6 py-4 font-bold text-center">จำนวนคัน</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-primary-50/30 transition-all">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.receive_code}</td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(item.receive_date)}</td>
                    <td className="px-6 py-4 text-gray-600">{item.branch_name}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>
                        <p className="font-medium">{item.creditor_code}</p>
                        <p className="text-xs text-gray-400">{item.creditor_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{item.delivery_no}</td>
                    <td className="px-6 py-4 text-gray-600">{item.warehouse_name}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">
                        {item.vehicles.length} คัน
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">{statusBadge(item.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {filteredItems.length > 0 && (
          <div className="p-4 bg-gray-50 border-t border-gray-100 text-xs text-gray-500">
            แสดง {filteredItems.length} รายการ | รวม {totalVehicles} คัน
          </div>
        )}
      </section>
    </div>
  );
};

export default ReceiveHistoryPage;
