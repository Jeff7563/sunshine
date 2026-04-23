import { FaListUl, FaPencil, FaTrash } from 'react-icons/fa6';
import { Pagination } from '../../components';
import { formatDate } from '../../utils/formatDate';

interface ReceiveMainTableProps {
  filteredItems: any[];
  paginatedItems: any[];
  selectedReceiveId: number | null;
  setSelectedReceiveId: (id: number | null) => void;
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  statusBadge: (status: string) => React.ReactNode;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const ReceiveMainTable = ({
  filteredItems,
  paginatedItems,
  selectedReceiveId,
  setSelectedReceiveId,
  onEdit,
  onDelete,
  statusBadge,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ReceiveMainTableProps) => {
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50 flex items-center justify-between">
        <h3 className="font-bold flex items-center gap-2 text-gray-700">
          <FaListUl className="text-accent-500 w-4 h-4" />รายการใบรับรถเข้า
        </h3>
      </div>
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
              <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-6 py-8 text-center text-gray-400">
                  ไม่พบข้อมูล
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedReceiveId(item.id)}
                  className={`group transition-all cursor-pointer ${
                    selectedReceiveId === item.id ? 'bg-accent-50/60' : 'hover:bg-accent-50/30'
                  }`}
                >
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
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          onEdit(item);
                        }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"
                      >
                        <FaPencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          onDelete(item.id);
                        }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"
                      >
                        <FaTrash className="w-3 h-3" />
                      </button>
                    </div>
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
        pageSizeOptions={[10, 20, 30]}
      />
    </section>
  );
};

export default ReceiveMainTable;
