import { FaListUl, FaPencil, FaTrash } from 'react-icons/fa6';
import { Pagination } from '@/components';
import { formatDate } from '@/features/stock/utils/formatDate';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface TransferMainTableProps {
  filteredItems: any[];
  paginatedItems: any[];
  selectedTransferId: number | null;
  setSelectedTransferId: (id: number | null) => void;
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  statusBadge: (status: string) => React.ReactNode;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const TransferMainTable = ({
  filteredItems,
  paginatedItems,
  selectedTransferId,
  setSelectedTransferId,
  onEdit,
  onDelete,
  statusBadge,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: TransferMainTableProps) => {
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50 flex items-center justify-between">
        <SectionTitle as="h3" className="font-bold flex items-center gap-2 text-gray-700">
          <FaListUl className="text-accent-500 w-4 h-4" />รายการโอนย้ายสินค้า
        </SectionTitle>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-bold">เลขที่โอน</th>
              <th className="px-6 py-4 font-bold">วันที่</th>
              <th className="px-6 py-4 font-bold">จากคลัง</th>
              <th className="px-6 py-4 font-bold">ไปยังคลัง</th>
              <th className="px-6 py-4 font-bold text-center">จำนวนคัน</th>
              <th className="px-6 py-4 font-bold text-center">สถานะ</th>
              <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                  ไม่พบข้อมูล
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedTransferId(item.id)}
                  className={`${
                    selectedTransferId === item.id ? 'bg-accent-50/60' : 'hover:bg-accent-50/30'
                  } transition-all group cursor-pointer`}
                >
                  <td className="px-6 py-4 font-medium text-gray-900">{item.transfer_code}</td>
                  <td className="px-6 py-4 text-gray-600">{formatDate(item.transfer_date)}</td>
                  <td className="px-6 py-4 text-gray-600">
                    <div>
                      <BodyText as="p" className="font-medium">{item.from_warehouse_name}</BodyText>
                      <BodyText as="p" className="text-xs text-gray-400">{item.from_branch_name}</BodyText>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    <div>
                      <BodyText as="p" className="font-medium">{item.to_warehouse_name}</BodyText>
                      <BodyText as="p" className="text-xs text-gray-400">{item.to_branch_name}</BodyText>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <BodyText as="span" className="bg-accent-50 text-accent-700 px-2 py-0.5 rounded-full text-xs font-medium">
                      {item.vehicles.length} คัน
                    </BodyText>
                  </td>
                  <td className="px-6 py-4 text-center">{statusBadge(item.status)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(item);
                        }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent-50 text-accent-600 hover:bg-accent-100"
                      >
                        <FaPencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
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
      />
    </section>
  );
};

export default TransferMainTable;
