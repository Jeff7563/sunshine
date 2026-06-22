import React from 'react';
import { TbReceiptRefund, TbFileDescription, TbCashBanknote, TbPhoto, TbPlus, TbX } from 'react-icons/tb';
import { BookingRefundForm } from '../components/BookingRefundForm';
import { useBookingRefundForm } from '../hooks/useBookingRefundForm';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { Alert } from '@/utils/sweetalert';

export const SalesBookingRefundPage = () => {
  const formMethods = useBookingRefundForm();
  const { isTransactionActive, editingId, formData, handleNew, handleSave, activeTab, setActiveTab } = formMethods;

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      formMethods.setIsTransactionActive(false);
      formMethods.resetForm();
    },
    backUrl: '/sales/booking/history'
  });

  const stepItems = [
    {
      id: 'document_details',
      title: 'ข้อมูลเอกสารและรายละเอียด',
      subtitle: 'อ้างอิงใบจองและข้อมูลลูกค้า',
      isActive: activeTab === 'document_details',
      onClick: () => setActiveTab('document_details')
    },
    {
      id: 'financial_details',
      title: 'ข้อมูลการเงินและวิธีคืนเงิน',
      subtitle: 'จำนวนเงินมัดจำและวิธีคืน',
      isActive: activeTab === 'financial_details',
      onClick: () => setActiveTab('financial_details')
    },
    {
      id: 'attachments',
      title: 'หลักฐานและรูปภาพ',
      subtitle: 'แนบสลิป/หลักฐานการโอน',
      isActive: activeTab === 'attachments',
      onClick: () => setActiveTab('attachments')
    }
  ];

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกคืนเงินมัดจำ"
          icon={TbReceiptRefund}
          onBack={handleGoBack}
          onSave={handleSave}
          onNew={handleNew}
          isNew={!editingId}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          saveLabel="บันทึกคืนเงิน"
          docNo={formData.refund_no || '--'}
          docLabel="REFUND NO."
          recorderName={formData.customer_name || '-'}
          recordDate={formData.refund_date || '-'}
          leftActions={null}
        />
      }
      steps={stepItems}
      tools={null}
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        {(!isTransactionActive && !editingId) && (
           <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มสร้างใบคืนเงินมัดจำ')}
           />
        )}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            {activeTab === 'document_details' ? (
              <><TbFileDescription className="text-primary-500 w-6 h-6" /> <h2 className="text-lg font-bold">ข้อมูลเอกสารและรายละเอียด</h2></>
            ) : activeTab === 'financial_details' ? (
              <><TbCashBanknote className="text-primary-500 w-6 h-6" /> <h2 className="text-lg font-bold">ข้อมูลการเงินและวิธีคืนเงิน</h2></>
            ) : (
              <><TbPhoto className="text-primary-500 w-6 h-6" /> <h2 className="text-lg font-bold">หลักฐานและรูปภาพ</h2></>
            )}
          </div>
          <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic">
            {editingId ? `Edit / ${formData.refund_no}` : 'New Record'}
          </span>
        </div>

        <div className="p-6">
          <BookingRefundForm {...formMethods} />
        </div>
      </div>
    </StepFormLayout>
  );
};

export default SalesBookingRefundPage;