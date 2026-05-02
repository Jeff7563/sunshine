import { useState } from 'react';
import { TbHistory, TbReceipt } from 'react-icons/tb';
import { useSalesBooking } from '../hooks/useSalesBooking';
import { PageHeader, Pagination, SearchBar } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';

const SalesHistoryPage = () => {
  const { items } = useSalesBooking();
  const [searchTerm, setSearchTerm] = useState('');

  // Filter only completed sales
  const completedSales = items.filter((item) => item.status === 'completed');

  const filteredItems = completedSales.filter(
    (item) =>
      item.sale_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.vehicle.chassis_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.salesperson.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const {
    currentPage,
    pageSize,
    paginatedItems,
    totalItems,
    setCurrentPage,
    setPageSize,
  } = usePagination(filteredItems);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbHistory}
        title="ประวัติการขาย"
        breadcrumbs={[{ label: 'การขาย', path: '/sales/history' }, { label: 'ประวัติการขาย' }]}
      />

      {/* Search */}
      <div className="flex justify-end">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา เลขที่ขาย, เลขตัวถัง..." />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">ยอดขายทั้งหมด</p>
              <p className="text-2xl font-bold text-green-600">
                {completedSales.length} รายการ
              </p>
            </div>
            <TbReceipt className="w-12 h-12 text-green-500 opacity-20" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">มูลค่ารวม</p>
              <p className="text-2xl font-bold text-blue-600">
                ฿{completedSales.reduce((sum, item) => sum + item.net_price, 0).toLocaleString()}
              </p>
            </div>
            <TbReceipt className="w-12 h-12 text-blue-500 opacity-20" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">ยอดจัดเฉลี่ย</p>
              <p className="text-2xl font-bold text-purple-600">
                ฿{completedSales.length > 0 
                  ? Math.round(completedSales.reduce((sum, item) => sum + item.finance_amount, 0) / completedSales.length).toLocaleString()
                  : '0'}
              </p>
            </div>
            <TbReceipt className="w-12 h-12 text-purple-500 opacity-20" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-green-50 to-emerald-50 border-b-2 border-green-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">เลขที่ขาย</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">วันที่</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">เลขตัวถัง</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">รถ</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">ราคาขาย</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">ส่วนลด</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">ราคาสุทธิ</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700">ประเภท</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">ยอดจัด</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">พนักงานขาย</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedItems.map((item) => (
              <tr key={item.id} className="hover:bg-green-50 transition-colors">
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.sale_code}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{formatDate(item.sale_date)}</td>
                <td className="px-4 py-3 text-sm text-gray-600 font-mono">{item.vehicle.chassis_no}</td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {item.vehicle.brand_name} {item.vehicle.model_name}
                  <br />
                  <span className="text-xs text-gray-500">{item.vehicle.color_name} / {item.vehicle.year}</span>
                </td>
                <td className="px-4 py-3 text-sm text-right text-gray-600">
                  ฿{item.sale_price.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-sm text-right text-red-600">
                  {item.discount > 0 ? `-฿${item.discount.toLocaleString()}` : '-'}
                </td>
                <td className="px-4 py-3 text-sm text-right font-semibold text-green-600">
                  ฿{item.net_price.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    item.payment_type === 'cash' 
                      ? 'bg-green-100 text-green-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {item.payment_type === 'cash' ? 'เงินสด' : 'ผ่อน'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-right text-blue-600 font-medium">
                  {item.payment_type === 'finance' ? `฿${item.finance_amount.toLocaleString()}` : '-'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.salesperson}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {paginatedItems.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <TbHistory className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>ไม่พบประวัติการขาย</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};

export default SalesHistoryPage;
