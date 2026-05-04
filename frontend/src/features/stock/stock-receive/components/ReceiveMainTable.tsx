import { FaPencil, FaTrash } from 'react-icons/fa6';
import { Pagination } from '../../components';
import { formatDate } from '../../utils/formatDate';
import { Alert } from '@/utils/sweetalert';

interface ReceiveMainTableProps {
  filteredItems: any[];
  paginatedItems: any[];
  selectedReceiveId: number | null;
  setSelectedReceiveId: (id: number | null) => void;
  onEdit: (item: any) => void;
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
  const handleCancelClick = (item: any) => {
    Alert.fire({
      title: 'ระบุเหตุผลการยกเลิกใบรับรถ',
      input: 'text',
      inputPlaceholder: 'กรอกเหตุผลที่ต้องการยกเลิก...',
      showCancelButton: true,
      confirmButtonText: 'ยืนยันยกเลิก',
      cancelButtonText: 'ปิด',
      confirmButtonColor: '#ef4444',
      inputValidator: (value) => {
        if (!value) return 'กรุณาระบุเหตุผลการยกเลิก';
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed) {
        onCancelRequest(item.id, result.value);
        Alert.toast('ยกเลิกใบรับรถเรียบร้อยแล้ว', 'success');
      }
    });
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
              <th className="px-6 py-5">เลขที่รับ</th>
              <th className="px-6 py-5">ใบกำกับ</th>
              <th className="px-6 py-5">วันที่รับ</th>
              <th className="px-6 py-5 text-center">สาขา</th>
              <th className="px-6 py-5">เจ้าหนี้</th>
              <th className="px-6 py-5">เลขที่ใบส่ง</th>
              <th className="px-6 py-5 text-center">คลัง</th>
              <th className="px-6 py-5 text-center">จำนวนคัน</th>
              <th className="px-6 py-5 text-center">สถานะ</th>
              <th className="px-6 py-5 text-right">เครื่องมือ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">
                  ไม่พบข้อมูลใบรับรถในระบบ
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
                    className={`group transition-all cursor-pointer border-b border-gray-50 last:border-0 hover:bg-orange-50/30 bg-white ${isCancelled ? 'opacity-60' : ''}`}
                  >
                    <td className="px-6 py-6">
                      <span className={`text-base font-semibold ${isCancelled ? 'text-gray-400' : 'text-orange-600'} tracking-tight`}>{item.receive_id}</span>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-base font-semibold text-gray-700">{item.tax_invoice_no || '-'}</span>
                    </td>
                    <td className="px-6 py-6 font-semibold text-gray-700 tabular-nums text-base">{formatDate(item.receive_date)}</td>
                    <td className="px-6 py-6 font-semibold text-gray-800 text-base">{branchName}</td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col">
                        <span className="text-base font-semibold text-gray-800 uppercase">{item.supplier_id}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.creditor_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6 font-semibold text-gray-500 text-base">{item.delivery_no || '-'}</td>
                    <td className="px-6 py-6 font-semibold text-gray-800 text-base">{warehouseName}</td>
                    <td className="px-6 py-6 text-center">
                      <span className="bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold border border-gray-200 shadow-sm">
                        {item.vehicles.length} คัน
                      </span>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <div className="flex flex-col items-center gap-1">
                        {statusBadge(item.status)}
                      </div>
                    </td>
                    <td className="px-6 py-6 text-right">
                      <div className="flex justify-end gap-2 transition-all">
                        {!isCancelled && (
                          <>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                onEdit(item);
                              }}
                              className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"
                              title="แก้ไข"
                            >
                              <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                            </button>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                handleCancelClick(item);
                              }}
                              className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
                              title="ยกเลิกใบรับรถ"
                            >
                              <FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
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
        pageSizeOptions={[10, 20, 50]}
      />
    </>
  );
};

export default ReceiveMainTable;
