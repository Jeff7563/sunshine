import { SectionTitle } from '@/components';
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ModalFrame } from '@/components/ui/Modal';
import { BookingRefund, RefundStatus } from '@/regionAPI/sl/sl_sales_booking_refund/types/booking-refund.types';
import { TbCheck, TbPhoto } from 'react-icons/tb';
import { StatusBadge } from '@/components/data-display';
import { EvidenceImageViewerModal } from './EvidenceImageViewerModal';
import { useBookingRefundParameters } from '@/features/parameters/setup-sell/booking-refund-parameters';

interface ApprovalDetailModalProps {
  item: BookingRefund | null;
  onClose: () => void;
  onApprove: (id: string, newStatus: RefundStatus, remarks?: string) => void;
}

export const ApprovalDetailModal: React.FC<ApprovalDetailModalProps> = ({
  item,
  onClose,
  onApprove,
}) => {
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const [localStatus, setLocalStatus] = useState<RefundStatus | ''>('');
  const { statusOptions } = useBookingRefundParameters();

  if (!item) return null;

  const evidenceImages = item.evidence_images as Record<string, string>;
  const imageKeys = Object.keys(evidenceImages || {});

  const modal = createPortal(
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
            <SectionTitle as="h4" className="font-bold text-gray-900 border-b pb-2">ข้อมูลทั่วไป</SectionTitle>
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
            <SectionTitle as="h4" className="font-bold text-gray-900 border-b pb-2">ข้อมูลการเงิน</SectionTitle>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <span className="text-gray-500 col-span-1">คืนเงินโดย:</span>
              <span className="font-medium text-gray-900 col-span-2">
                {item.refund_method === 'cash' ? 'เงินสด' : 'เงินโอน'}
              </span>
              <span className="text-gray-500 col-span-1">ยอดมัดจำเดิม:</span>
              <span className="font-medium text-gray-900 col-span-2 tabular-nums">฿{item.original_deposit_amount.toLocaleString()}</span>
              <span className="text-gray-500 col-span-1 text-primary-600 font-medium">ยอดเงินคืน:</span>
              <span className="font-bold text-primary-600 col-span-2 tabular-nums text-base">฿{item.refund_amount.toLocaleString()}</span>
              <span className="text-gray-500 col-span-1">มูลค่าส่วนต่าง:</span>
              <span className="font-medium text-gray-900 col-span-2 tabular-nums">฿{item.difference_amount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Evidence Images */}
        <div className="space-y-3 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
          <div className="flex items-center justify-between">
            <SectionTitle as="h4" className="font-bold text-gray-900 flex items-center gap-2">
              <TbPhoto className="text-blue-500" size={18} />
              ไฟล์หลักฐานแนบ ({imageKeys.length} รูป)
            </SectionTitle>
            {imageKeys.length > 0 && (
              <button
                onClick={() => setIsImageViewerOpen(true)}
                className="px-3 py-1.5 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1.5"
              >
                <TbPhoto size={15} /> ดูรูปแนบ
              </button>
            )}
          </div>
          {imageKeys.length === 0 ? (
            <p className="text-sm text-gray-400 italic">ไม่มีไฟล์หลักฐานแนบ</p>
          ) : (
            <div className="flex gap-2 flex-wrap">
              {imageKeys.map((key) => (
                <button key={key} onClick={() => setIsImageViewerOpen(true)}
                  className="w-16 h-16 rounded-lg overflow-hidden border-2 border-blue-200 hover:border-blue-400 transition-all"
                >
                  <img src={evidenceImages[key]} alt={key} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Reasons and Remarks */}
        <div className="space-y-4 bg-primary-50/50 p-4 rounded-xl border border-primary-100">
          <SectionTitle as="h4" className="font-bold text-gray-900">เหตุผลและรายละเอียด</SectionTitle>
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
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">สถานะ</label>
              <select
                value={localStatus}
                onChange={(e) => setLocalStatus(e.target.value as RefundStatus)}
                className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 bg-white focus:ring-2 focus:ring-primary-400 focus:border-primary-400 font-normal text-gray-700 shadow-sm"
              >
                <option value="" disabled>เลือกสถานะ...</option>
                {statusOptions.map((status) => (
                  <option key={status.id} value={status.status_code}>{status.status_name}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <button
                disabled={!localStatus}
                onClick={() => { if (localStatus) onApprove(item.id, localStatus); }}
                className="px-6 py-2.5 text-sm font-bold text-white bg-primary-500 hover:bg-primary-600 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed rounded-xl transition-all shadow-sm flex items-center gap-2"
              >
                <TbCheck size={18} /> ยืนยัน
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalFrame>,
    document.body
  );

  return (
    <>
      {modal}
      <EvidenceImageViewerModal
        item={isImageViewerOpen ? item : null}
        onClose={() => setIsImageViewerOpen(false)}
      />
    </>
  );
};


