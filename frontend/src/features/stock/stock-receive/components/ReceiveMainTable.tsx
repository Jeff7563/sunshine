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
              <th className="px-6 py-4">เลขที่รับ / ใบกำกับ</th>
              <th className="px-6 py-4">วันที่รับ</th>
              <th className="px-6 py-4">สาขา</th>
              <th className="px-6 py-4">เจ้าหนี้</th>
              <th className="px-6 py-4">เลขที่ใบส่ง</th>
              <th className="px-6 py-4">คลัง</th>
              <th className="px-6 py-4 text-center">จำนวนคัน</th>
              <th className="px-6 py-4 text-center">สถานะ</th>
              <th className="px-6 py-4 text-right">เครื่องมือ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">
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
                    className={`group transition-all cursor-pointer border-b border-gray-50 last:border-0 hover:bg-orange-50/30 ${
                      selectedReceiveId === item.id ? 'bg-orange-50/50' : 'bg-white'
                    } ${isCancelled ? 'opacity-60' : ''}`}
                  >
                    <td className="px-6 py-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-orange-600 font-mono tracking-tight text-[15px]">{item.receive_id}</span>
                        <div className="flex gap-1.5 mt-1.5">
                          {item.condition && (
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black border uppercase tracking-tighter w-fit ${
                              item.condition.includes('ใหม่') 
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                : 'bg-slate-50 text-slate-500 border-slate-100'
                            }`}>
                              {item.condition}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-orange-50 text-orange-600 border border-orange-100 uppercase tracking-tighter w-fit">
                            {item.source_from || 'พร้อมขาย'} {item.vehicles?.length || 0} คัน
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6 font-bold text-gray-500 tabular-nums text-[14px]">{formatDate(item.receive_date)}</td>
                    <td className="px-6 py-6 font-bold text-gray-800 text-[14px]">{branchName}</td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col">
                        <span className="text-[14px] font-bold text-gray-800 uppercase">{item.supplier_id}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.creditor_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6 font-bold text-gray-500 text-[13px]">{item.delivery_no || '-'}</td>
                    <td className="px-6 py-6 font-bold text-gray-800 text-[14px]">{warehouseName}</td>
                    <td className="px-6 py-6 text-center">
                      <span className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[12px] font-bold border border-gray-200 shadow-sm">
                        {item.vehicles.length} คัน
                      </span>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <div className="flex flex-col items-center gap-1">
                        {statusBadge(item.status)}
                      </div>
                    </td>
                    <td className="px-6 py-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        {!isCancelled && (
                          <>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                onEdit(item);
                              }}
                              className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100 text-blue-600 hover:border-blue-200 hover:bg-blue-50 shadow-sm transition-all"
                              title="แก้ไข"
                            >
                              <FaPencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                handleCancelClick(item);
                              }}
                              className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100 text-red-500 hover:border-red-200 hover:bg-red-50 shadow-sm transition-all"
                              title="ยกเลิกใบรับรถ"
                            >
                              <FaTrash className="w-3.5 h-3.5" />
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
