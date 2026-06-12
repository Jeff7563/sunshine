import { FaListUl, FaPencil, FaTrash } from 'react-icons/fa6';
import { Pagination } from '@/features/stock/components';
import { formatDate } from '@/features/stock/utils/formatDate';
import { Alert } from '@/utils/sweetalert';
import type { StockReceiveItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface ReceiveMainTableProps {
  filteredItems: StockReceiveItem[];
  paginatedItems: StockReceiveItem[];
  selectedReceiveId: number | null;
  setSelectedReceiveId: (id: number | null) => void;
  onEdit: (item: StockReceiveItem) => void;
  onDelete: (id: number) => void;
  onCancelRequest: (id: number, reason: string) => void;
  statusBadge: (status: string) => React.ReactNode;
  branches: { id: number; branch_name: string }[];
  warehouses: { id: number; warehouse_name: string }[];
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
  onCancelRequest,
  statusBadge,
  branches,
  warehouses,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ReceiveMainTableProps) => {
  const handleCancelClick = (item: StockReceiveItem) => {
    Alert.fire({
      title: 'เธฃเธฐเธเธธเน€เธซเธ•เธธเธเธฅเธเธฒเธฃเธขเธเน€เธฅเธดเธเนเธเธฃเธฑเธเธฃเธ–',
      input: 'text',
      inputPlaceholder: 'เธเธฃเธญเธเน€เธซเธ•เธธเธเธฅเธ—เธตเนเธ•เนเธญเธเธเธฒเธฃเธขเธเน€เธฅเธดเธ...',
      showCancelButton: true,
      confirmButtonText: 'เธขเธทเธเธขเธฑเธเธขเธเน€เธฅเธดเธ',
      cancelButtonText: 'เธเธดเธ”',
      confirmButtonColor: '#ef4444',
      inputValidator: (value) => {
        if (!value) return 'เธเธฃเธธเธ“เธฒเธฃเธฐเธเธธเน€เธซเธ•เธธเธเธฅเธเธฒเธฃเธขเธเน€เธฅเธดเธ';
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed) {
        onCancelRequest(item.id, result.value);
        Alert.success('เธขเธเน€เธฅเธดเธเนเธเธฃเธฑเธเธฃเธ–เน€เธฃเธตเธขเธเธฃเนเธญเธขเนเธฅเนเธง');
      }
    });
  };
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50 flex items-center justify-between">
        <SectionTitle as="h3" className="font-semibold flex items-center gap-2 text-gray-700">
          <FaListUl className="text-accent-500 w-4 h-4" />เธฃเธฒเธขเธเธฒเธฃเนเธเธฃเธฑเธเธฃเธ–เน€เธเนเธฒ
        </SectionTitle>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-semibold">เน€เธฅเธเธ—เธตเนเธฃเธฑเธ / เนเธเธเธณเธเธฑเธ</th>
              <th className="px-6 py-4 font-semibold">เธงเธฑเธเธ—เธตเนเธฃเธฑเธ</th>
              <th className="px-6 py-4 font-semibold">เธชเธฒเธเธฒ</th>
              <th className="px-6 py-4 font-semibold">เน€เธเนเธฒเธซเธเธตเน</th>
              <th className="px-6 py-4 font-semibold">เน€เธฅเธเธ—เธตเนเนเธเธชเนเธ</th>
              <th className="px-6 py-4 font-semibold">เธเธฅเธฑเธ</th>
              <th className="px-6 py-4 font-semibold text-center">เธเธณเธเธงเธเธเธฑเธ</th>
              <th className="px-6 py-4 font-semibold text-center">เธชเธ–เธฒเธเธฐ</th>
              <th className="px-6 py-4 font-semibold text-right">เน€เธเธฃเธทเนเธญเธเธกเธทเธญ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-6 py-8 text-center text-gray-400">
                  เนเธกเนเธเธเธเนเธญเธกเธนเธฅ
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => {
                const isCancelled = item.status === 'cancelled';
                const branchName = branches.find((b) => b.id === item.branch_id)?.branch_name || item.branch_name || '-';
                const warehouseName = warehouses.find((w) => w.id === item.warehouse_id)?.warehouse_name || item.warehouse_name || '-';

                return (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedReceiveId(item.id)}
                    className={`group transition-all cursor-pointer ${
                      selectedReceiveId === item.id ? 'bg-accent-50' : 'bg-white hover:bg-gray-50'
                    } ${isCancelled ? 'opacity-60' : ''}`}
                  >
                    <td className={`px-6 py-4 ${isCancelled ? 'border-l-4 border-red-400' : 'border-l-4 border-transparent'}`}>
                      <div className="flex flex-col">
                        <BodyText as="span" className="font-semibold text-gray-800">{item.receive_id}</BodyText>
                        <div className="flex gap-1.5 mt-1">
                          <BodyText as="span" className="px-2 py-0.5 bg-gray-50 text-gray-500 rounded-lg text-[10px] font-bold border border-gray-100 uppercase tracking-tighter">
                            {item.condition}
                          </BodyText>
                          <BodyText as="span" className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-bold border border-indigo-100 uppercase tracking-tight">
                            {item.source_from || 'เธเธฃเนเธญเธกเธเธฒเธข'}
                          </BodyText>
                        </div>
                      </div>
                      <div className="text-[10px] text-gray-400 mt-1">เนเธ”เธข: {item.created_by || 'system'}</div>
                      {item.invoice_no && (
                        <div className="flex items-center gap-1 mt-1 text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded w-fit border border-blue-100">
                          INV: {item.invoice_no}
                        </div>
                      )}
                      {item.cancel_reason && (
                        <div className="mt-1 text-[10px] text-red-500 font-semibold bg-red-50 px-1.5 py-0.5 rounded border border-red-100 inline-block">
                          เธขเธเน€เธฅเธดเธ: {item.cancel_reason} ({item.cancelled_by})
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(item.receive_date)}</td>
                    <td className="px-6 py-4 text-gray-600">{branchName}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>
                        <BodyText as="p" className="font-medium uppercase">{item.supplier_id}</BodyText>
                        <BodyText as="p" className="text-xs text-gray-400">{item.creditor_name}</BodyText>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{item.delivery_no || '-'}</td>
                    <td className="px-6 py-4 text-gray-600">{warehouseName}</td>
                    <td className="px-6 py-4 text-center">
                      <BodyText as="span" className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                        {item.vehicles.length} เธเธฑเธ
                      </BodyText>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        {statusBadge(item.status)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        {!isCancelled && (
                          <>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                onEdit(item);
                              }}
                              className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"
                              title="เนเธเนเนเธ"
                            >
                              <FaPencil className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                handleCancelClick(item);
                              }}
                              className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"
                              title="เธขเธเน€เธฅเธดเธเนเธเธฃเธฑเธเธฃเธ–"
                            >
                              <FaTrash className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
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
