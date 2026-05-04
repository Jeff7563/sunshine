import { FaPenToSquare } from 'react-icons/fa6';
import { TbFileDescription, TbFileX } from 'react-icons/tb';
import { Pagination } from '../../components';
import { Alert } from '@/utils/sweetalert';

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
  onCancelRequest,
  statusBadge,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: CostMainTableProps) => {
  const handleCancelClick = (item: any) => {
    Alert.fire({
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
        Alert.toast('ยกเลิกบันทึกต้นทุนเรียบร้อยแล้ว', 'success');
      }
    });
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
              <th className="px-6 py-4">เลขที่เอกสาร</th>
              <th className="px-6 py-4">วันที่</th>
              <th className="px-6 py-4">ใบรับ</th>
              <th className="px-6 py-4">บจก.ผู้จำหน่าย</th>
              <th className="px-6 py-4">เจ้าหนี้</th>
              <th className="px-6 py-4 text-center">เลขใบกำกับภาษี</th>
              <th className="px-6 py-4 text-right">ยอดสุทธิรวม VAT</th>
              <th className="px-6 py-4 text-center">สถานะ</th>
              <th className="px-6 py-4 text-right">เครื่องมือ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">
                  ไม่พบข้อมูลเอกสารต้นทุนในระบบ
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => {
                const isCancelled = item.status === 'cancelled';
                return (
                  <tr
                    key={item.id}
                    className={`group transition-all cursor-pointer border-b border-gray-50 last:border-0 hover:bg-orange-50/30 ${
                      isCancelled ? 'opacity-60' : ''
                    }`}
                  >
                    <td className="px-6 py-6">
                      <div className="flex flex-col">
                        <span className={`text-base font-semibold tracking-tight ${isCancelled ? 'text-gray-400' : 'text-orange-600'}`}>{item.cost_code}</span>
                        {item.cancel_reason && (
                          <div className="mt-2 text-[10px] text-red-500 font-semibold bg-red-50 px-1.5 py-0.5 rounded border border-red-100 inline-block">
                            ยกเลิก: {item.cancel_reason}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-base font-semibold text-gray-700">{new Date(item.record_date).toLocaleDateString('th-TH')}</span>
                    </td>
                    <td className="px-6 py-6">
                      <span className={`text-base font-semibold ${isCancelled ? 'text-gray-400' : 'text-blue-600'}`}>{item.receive_ref_no}</span>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-base font-semibold text-gray-700 truncate max-w-[200px]" title={item.creditor_name}>
                        {item.creditor_name}
                      </span>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-gray-500 font-semibold uppercase tracking-tight bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg text-sm">
                        {item.supplier_id}
                      </span>
                    </td>
                    <td className="px-6 py-6 text-center">
                      {item.tax_invoice_no ? (
                        <div className="flex flex-col items-center">
                          <span className={`text-base font-semibold px-2.5 py-1 rounded-lg border shadow-sm tracking-tighter ${isCancelled ? 'bg-gray-50 text-gray-400 border-gray-200' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                            {item.tax_invoice_no}
                          </span>
                          <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest mt-1">
                            {new Date(item.tax_invoice_date || '').toLocaleDateString('th-TH')}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-300 font-bold italic">-</span>
                      )}
                    </td>
                    <td className={`px-6 py-6 text-right font-semibold tabular-nums text-base tracking-tight ${isCancelled ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {(item.total_amount_inc_tax || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-6 text-center">{statusBadge(item.status)}</td>
                    <td className="px-6 py-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => onEdit(item)}
                          className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100 text-blue-600 hover:border-blue-200 hover:bg-blue-50 shadow-sm transition-all"
                          title="แก้ไข"
                        >
                          <FaPenToSquare size={13} />
                        </button>
                        {!isCancelled && (
                          <button
                            onClick={() => handleCancelClick(item)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100 text-red-500 hover:border-red-200 hover:bg-red-50 shadow-sm transition-all"
                            title="ยกเลิก"
                          >
                            <TbFileX className="w-5 h-5" />
                          </button>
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

export default CostMainTable;
