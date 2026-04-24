import { FaTrash, FaBan, FaCheck } from 'react-icons/fa6';
import { TbFileDescription, TbAlertCircle } from 'react-icons/tb';
import { Pagination } from '../../components';
import Swal from 'sweetalert2';

interface CostMainTableProps {
  items: any[];
  paginatedItems: any[];
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  onCancelRequest: (id: number, reason: string) => void;
  statusBadge: (status: string) => React.ReactNode;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const CostMainTable = ({
  paginatedItems,
  onEdit,
  onDelete,
  onCancelRequest,
  statusBadge,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: CostMainTableProps) => {
  const handleCancelClick = (item: any) => {
    Swal.fire({
      title: 'ระบุเหตุผลการยกเลิกบันทึกต้นทุน',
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
        Swal.fire({
          title: 'สำเร็จ',
          text: 'ยกเลิกบันทึกต้นทุนเรียบร้อยแล้ว',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50/80 border-b border-gray-100">
            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <th className="px-6 py-5">เลขที่ต้นทุน / วันที่</th>
              <th className="px-6 py-5">ใบรับ / ผู้จำหน่าย</th>
              <th className="px-6 py-5">เจ้าหนี้</th>
              <th className="px-6 py-5 text-center">ใบส่งของ / ใบกำกับ</th>
              <th className="px-6 py-5 text-right font-bold">รวมสุทธิ</th>
              <th className="px-6 py-5 text-center">สถานะ</th>
              <th className="px-6 py-5 text-right">เครื่องมือ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-sm italic-placeholder">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-gray-400 font-medium whitespace-nowrap">
                  ไม่พบข้อมูลในระบบ
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => {
                const isCancelled = item.status === 'cancelled';
                return (
                  <tr key={item.id} className={`hover:bg-gray-50/50 transition-all group ${isCancelled ? 'opacity-50 bg-gray-50/50 italic' : ''}`}>
                    <td className="px-6 py-5">
                      <div className="font-black text-gray-800">{item.cost_code}</div>
                      <div className="text-[10px] text-gray-400 font-black uppercase">โดย: {item.created_by || 'system'}</div>
                      {item.cancel_reason && (
                        <div className="mt-1 text-[10px] text-red-500 font-bold bg-red-50 px-1.5 py-0.5 rounded border border-red-100 inline-block">
                          ยกเลิก: {item.cancel_reason} ({item.cancelled_by})
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <div className="font-bold text-blue-600">{item.receive_code}</div>
                      <div className="text-[10px] text-gray-400 font-black uppercase truncate max-w-[150px]">
                        {item.creditor_name}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="font-bold text-gray-700">{item.creditor_code}</div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="font-bold text-gray-600">{item.delivery_no || '-'}</div>
                      <div className="text-[10px] text-accent-500 font-black uppercase tracking-tight">
                        {item.tax_invoice_no || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right font-black text-gray-900 border-r border-gray-50/50">
                      {(
                        item.vehicles.reduce((s: number, v: any) => s + v.cost_price * v.quantity, 0) * (1 + item.vat_rate / 100)
                      ).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-5 text-center">{statusBadge(item.status)}</td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        {!isCancelled && (
                          <>
                            <button
                              onClick={() => onEdit(item)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100"
                              title="แก้ไข"
                            >
                              <TbFileDescription className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleCancelClick(item)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 border border-red-100"
                              title="ยกเลิก"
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
      <div className="px-6 py-4 bg-gray-50/30 border-t border-gray-100">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </div>
  );
};

export default CostMainTable;
