import { FaTrash, FaPenToSquare } from 'react-icons/fa6';
import { TbFileDescription, TbFileX } from 'react-icons/tb';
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
        void Swal.fire({
          title: 'สำเร็จ',
          text: 'ยกเลิกบันทึกต้นทุนเรียบร้อยแล้ว',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  };

  const headerClass = "px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider";

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50 flex items-center justify-between">
        <h3 className="font-bold flex items-center gap-2 text-gray-700">
          <TbFileDescription className="text-accent-500 w-4 h-4" />รายการใบต้นทุนสินค้ารับ
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <th className={headerClass}>เลขที่เอกสาร / วันที่</th>
              <th className={headerClass}>ใบรับ / บจก.ผู้จำหน่าย</th>
              <th className={headerClass}>เจ้าหนี้</th>
              <th className={`${headerClass} text-center`}>ใบส่งของ / ใบกำกับ</th>
              <th className={`${headerClass} text-right`}>ยอดสุทธิรวม VAT</th>
              <th className={`${headerClass} text-center`}>สถานะ</th>
              <th className={`${headerClass} text-right`}>จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-gray-400 font-medium">
                   -- ไม่พบข้อมูลเอกสารต้นทุนในระบบ --
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => {
                const isCancelled = item.status === 'cancelled';
                return (
                  <tr key={item.id} className={`hover:bg-gray-50 transition-all group ${isCancelled ? 'opacity-60 bg-gray-50' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-800">{item.cost_code}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                         <span className="text-[10px] text-gray-400">โดย: {item.created_by || 'system'}</span>
                         <span className="text-[10px] text-gray-400">{new Date(item.cost_date).toLocaleDateString('th-TH')}</span>
                      </div>
                      {item.cancel_reason && (
                        <div className="mt-1 text-[10px] text-red-500 font-bold bg-red-50 px-1.5 py-0.5 rounded border border-red-100 inline-block">
                          ยกเลิก: {item.cancel_reason}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-blue-600">{item.receive_code}</div>
                      <div className="text-xs text-gray-400 uppercase truncate mt-0.5 max-w-[180px]" title={item.creditor_name}>
                        {item.creditor_name}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-600 font-medium uppercase">{item.creditor_code}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center gap-0.5">
                        <span className="text-xs text-gray-500 font-medium">{item.delivery_no || '-'}</span>
                        {item.tax_invoice_no && (
                          <span className="text-[10px] font-black text-accent-500 bg-accent-50 px-1.5 py-0.5 rounded border border-accent-100">
                            TAX: {item.tax_invoice_no}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-gray-800 tabular-nums">
                      {(
                         item.net_total || item.vehicles.reduce((s: number, v: any) => s + v.cost_price * v.quantity, 0) * (1 + item.vat_rate / 100)
                      ).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-center">{statusBadge(item.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => onEdit(item)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 transition-all shadow-sm"
                          title="แก้ไข"
                        >
                          <FaPenToSquare size={12} />
                        </button>
                        {!isCancelled && (
                          <button
                            onClick={() => handleCancelClick(item)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 transition-all shadow-sm"
                            title="ยกเลิก"
                          >
                            <TbFileX className="w-4 h-4" />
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
      <div className="px-6 py-4 bg-gray-50/30 border-t border-gray-100">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </section>
  );
};

export default CostMainTable;
