import React from 'react';
import { createPortal } from 'react-dom';
import { ModalFrame } from '@/components/ui/Modal';
import { BookingRefund, RefundStatus } from '../mocks/booking-refund.mock';
import { TbCheck, TbX, TbEdit, TbPhoto } from 'react-icons/tb';
import { StatusBadge } from '@/components/data-display';

interface ApprovalDetailModalProps {
  item: BookingRefund | null;
  onClose: () => void;
  onApprove: (id: string, newStatus: RefundStatus) => void;
}

export const ApprovalDetailModal: React.FC<ApprovalDetailModalProps> = ({
  item,
  onClose,
  onApprove,
}) => {
  if (!item) return null;

  return createPortal(
    <ModalFrame
      title="รายละเอียดการขอคืนเงินมัดจำ"
      subtitle={`เลขที่ใบคืนมัดจำ: ${item.refund_no}`}
      maxWidth="4xl"
      onClose={onClose}
    >
      <div className="space-y-6">
        {/* Header Info */}
        <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div>
            <p className="text-sm text-gray-500">สถานะปัจจุบัน</p>
            <div className="mt-1"><StatusBadge status={item.status} /></div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">วันที่ทำรายการ</p>
            <p className="font-semibold text-gray-900">{item.refund_date}</p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 border-b pb-2">ข้อมูลทั่วไป</h4>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="text-gray-500 col-span-1">อ้างถึงใบจอง:</span>
              <span className="font-medium text-gray-900 col-span-2">{item.booking_code}</span>
              
              <span className="text-gray-500 col-span-1">สาขาที่คืนเงิน:</span>
              <span className="font-medium text-gray-900 col-span-2">{item.refund_branch}</span>
              
              <span className="text-gray-500 col-span-1">รหัสลูกค้า:</span>
              <span className="font-medium text-gray-900 col-span-2">{item.customer_code}</span>
              
              <span className="text-gray-500 col-span-1">ชื่อลูกค้า:</span>
              <span className="font-medium text-gray-900 col-span-2">{item.customer_name}</span>
              
              <span className="text-gray-500 col-span-1">ผู้บันทึก:</span>
              <span className="font-medium text-gray-900 col-span-2">{item.recorder_name}</span>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 border-b pb-2">ข้อมูลการเงิน</h4>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="text-gray-500 col-span-1">ช่องทางคืนเงิน:</span>
              <span className="font-medium text-gray-900 col-span-2">
                {item.refund_method === 'cash' ? 'เงินสด' : 'เงินโอน'}
              </span>
              
              <span className="text-gray-500 col-span-1">ยอดมัดจำเดิม:</span>
              <span className="font-medium text-gray-900 col-span-2 tabular-nums">฿{item.original_deposit_amount.toLocaleString()}</span>
              
              <span className="text-gray-500 col-span-1 text-orange-600 font-medium">ยอดเงินคืน:</span>
              <span className="font-bold text-orange-600 col-span-2 tabular-nums text-base">฿{item.refund_amount.toLocaleString()}</span>
              
              <span className="text-gray-500 col-span-1">มูลค่าส่วนต่าง:</span>
              <span className="font-medium text-gray-900 col-span-2 tabular-nums">฿{item.difference_amount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Reasons and Remarks */}
        <div className="space-y-4 bg-orange-50/50 p-4 rounded-xl border border-orange-100">
          <h4 className="font-bold text-gray-900">เหตุผลและรายละเอียด</h4>
          <div className="text-sm space-y-3">
            <div>
              <p className="text-gray-500 mb-1">สาเหตุที่ลดหนี้:</p>
              <p className="font-medium text-gray-900">{item.credit_note_reason} - {item.credit_note_details}</p>
            </div>
            {item.remarks && (
              <div>
                <p className="text-gray-500 mb-1">หมายเหตุ:</p>
                <p className="font-medium text-gray-900">{item.remarks}</p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        {item.status === 'pending' && (
          <div className="flex gap-3 pt-4 border-t border-gray-100 justify-end">
            <button
              onClick={() => onApprove(item.id, 'adjusted')}
              className="px-4 py-2 bg-amber-50 text-amber-600 border border-amber-200 rounded-lg font-bold flex items-center gap-2 hover:bg-amber-100 transition-colors"
            >
              <TbEdit size={18} /> ปรับปรุงเป็นรายได้อื่น
            </button>
            <button
              onClick={() => onApprove(item.id, 'rejected')}
              className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg font-bold flex items-center gap-2 hover:bg-red-100 transition-colors"
            >
              <TbX size={18} /> ไม่อนุมัติ
            </button>
            <button
              onClick={() => onApprove(item.id, 'approved')}
              className="px-6 py-2 bg-emerald-500 text-white rounded-lg font-bold flex items-center gap-2 hover:bg-emerald-600 transition-colors shadow-sm"
            >
              <TbCheck size={18} /> อนุมัติคืนเงิน
            </button>
          </div>
        )}
      </div>
    </ModalFrame>,
    document.body
  );
};
