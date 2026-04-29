import { FaListUl } from 'react-icons/fa6';
import { Pagination } from '../../components';

interface ImportMainTableProps {
  filteredRecords: any[];
  paginatedItems: any[];
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const ImportMainTable = ({
  filteredRecords,
  paginatedItems,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: ImportMainTableProps) => {
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50">
        <h3 className="font-semibold flex items-center gap-2 text-gray-800">
          <FaListUl className="text-accent-500 w-4 h-4" /> รายการรับสินค้าจากโอนย้าย
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-400 text-[11px] uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4 font-semibold">เลขที่รับ</th>
              <th className="px-6 py-4 font-semibold">วันที่รับ</th>
              <th className="px-6 py-4 font-semibold">อ้างอิงเลขที่โอน</th>
              <th className="px-6 py-4 font-semibold text-center">จากสาขา/คลัง</th>
              <th className="px-6 py-4 font-semibold text-center">ไปยังสาขา/คลัง</th>
              <th className="px-6 py-4 font-semibold text-center">จำนวนคัน</th>
              <th className="px-6 py-4 font-semibold text-center">สถานะ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {filteredRecords.length === 0 ? (
              <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400 font-medium">ไม่พบข้อมูลรายการรับ</td></tr>
            ) : (
              paginatedItems.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50 transition-all border-b border-gray-50 last:border-0">
                  <td className="px-6 py-4 font-semibold text-gray-900">{r.import_code}</td>
                  <td className="px-6 py-4 font-medium text-gray-500">{r.import_date}</td>
                  <td className="px-6 py-4 text-accent-600 font-semibold">{r.transfer_code}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-[13px] font-semibold text-gray-700">{r.from_warehouse_name}</span>
                      <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest">{r.from_branch_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-[13px] font-semibold text-gray-700">{r.to_warehouse_name}</span>
                      <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest">{r.to_branch_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[11px] font-semibold border border-blue-100">{r.vehicles.length} คัน</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-[11px] font-semibold border border-green-200">รับแล้ว</span>
                  </td>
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
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </section>
  );
};

export default ImportMainTable;
