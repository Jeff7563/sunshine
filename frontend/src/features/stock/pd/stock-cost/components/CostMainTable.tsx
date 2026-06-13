import { FaPenToSquare } from 'react-icons/fa6';
import { TbFileDescription, TbFileX } from 'react-icons/tb';
import { Pagination } from '../../../components';
import { Alert } from '@/utils/sweetalert';
import type { StockCostItem, CostVehicleItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface CostMainTableProps {
  paginatedItems: StockCostItem[];
  onEdit: (item: StockCostItem) => void;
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
  const handleCancelClick = (item: StockCostItem) => {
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
        Alert.success('ยกเลิกบันทึกต้นทุนเรียบร้อยแล้ว');
      }
    });
  };

  const headerClass = "px-6 py-4 text-[11px] font-semibold text-gray-400 uppercase tracking-[0.2em] bg-gray-50/50 border-b border-gray-100";

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden transition-all">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className={headerClass}>เลขที่เอกสาร / วันที่</th>
              <th className={headerClass}>ใบรับ / บจก.ผู้จำหน่าย</th>
              <th className={headerClass}>เจ้าหนี้</th>
              <th className={`${headerClass} text-center`}>เลขใบกำกับภาษี</th>
              <th className={`${headerClass} text-right`}>ยอดสุทธิรวม VAT</th>
              <th className={`${headerClass} text-center`}>สถานะ</th>
              <th className={`${headerClass} text-right text-gray-400`}>จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-sm font-medium">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-24 text-center">
                   <div className="flex flex-col items-center gap-3">
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-300">
                        <TbFileDescription size={48} />
                      </div>
                      <BodyText as="p" className="font-semibold text-gray-400">-- ไม่พบข้อมูลเอกสารต้นทุนในระบบ --</BodyText>
                   </div>
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => {
                const isCancelled = item.status === 'cancelled';
                return (
                  <tr key={item.id} className={`hover:bg-accent-50/20 transition-all group relative ${isCancelled ? 'bg-rose-50/30' : 'bg-white'}`}>
                    <td className="px-6 py-5 relative">
                      {isCancelled && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />}
                      <div className={`font-semibold tracking-tight ${isCancelled ? 'text-gray-400' : 'text-gray-800'}`}>{item.cost_code}</div>
                      <div className="flex items-center gap-2 mt-1">
                         <BodyText as="span" className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Date:</BodyText>
                         <BodyText as="span" className="text-[10px] font-semibold text-gray-400">{new Date(item.record_date).toLocaleDateString('th-TH')}</BodyText>
                      </div>
                      {item.cancel_reason && (
                        <div className="mt-2 text-[10px] text-rose-600 font-semibold bg-rose-100/50 px-2 py-0.5 rounded border border-rose-200 inline-block uppercase tracking-tighter">
                          Reason: {item.cancel_reason}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <div className={`font-semibold hover:underline cursor-pointer transition-all ${isCancelled ? 'text-gray-400' : 'text-blue-600'}`}>
                        {item.receive_ref_no}
                      </div>
                      {item.delivery_no && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <BodyText as="span" className="text-[9px] font-semibold text-gray-300 uppercase tracking-widest leading-none">DN:</BodyText>
                          <BodyText as="span" className="text-[10px] font-semibold text-gray-400 truncate max-w-[150px]" title={item.delivery_no}>
                            {item.delivery_no}
                          </BodyText>
                        </div>
                      )}
                      <div className="text-[11px] font-semibold text-gray-400 mt-1 uppercase truncate max-w-[200px]" title={item.creditor_name}>
                        {item.creditor_name}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <BodyText as="span" className="text-gray-500 font-semibold uppercase tracking-tight bg-gray-50 border border-gray-100 px-2 py-1 rounded-md text-[10px]">{item.supplier_id}</BodyText>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex flex-col items-center gap-1.5">
                        {item.tax_invoice_no ? (
                          <>
                            <BodyText as="span" className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border shadow-sm font-mono tracking-tighter ${isCancelled ? 'bg-gray-100 text-gray-400 border-gray-200' : 'bg-accent-50/50 text-accent-700 border-accent-100'}`}>
                              {item.tax_invoice_no}
                            </BodyText>
                            <BodyText as="span" className="text-[9px] font-semibold text-gray-300 uppercase tracking-[0.2em]">{new Date(item.tax_invoice_date || '').toLocaleDateString('th-TH')}</BodyText>
                          </>
                        ) : (
                          <BodyText as="span" className="text-gray-300 font-semibold italic">-</BodyText>
                        )}
                      </div>
                    </td>
                    <td className={`px-6 py-5 text-right font-semibold tabular-nums text-[15px] tracking-tight ${isCancelled ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {(
                         item.total_amount_inc_tax || item.vehicles.reduce((s: number, v: CostVehicleItem) => s + v.cost_price * (v.quantity || 1), 0) * (1 + (item.vat_rate || 7) / 100)
                      ).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-5 text-center leading-none">{statusBadge(item.status)}</td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                        <button
                          onClick={() => onEdit(item)}
                          className="w-9 h-9 rounded-xl flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white border border-blue-100 transition-all shadow-sm active:scale-90"
                          title="แก้ไข"
                        >
                          <FaPenToSquare size={13} />
                        </button>
                        {!isCancelled && (
                          <button
                            onClick={() => handleCancelClick(item)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white border border-rose-100 transition-all shadow-sm active:scale-90"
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
      <div className="px-8 py-5 bg-white border-t border-gray-100">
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
