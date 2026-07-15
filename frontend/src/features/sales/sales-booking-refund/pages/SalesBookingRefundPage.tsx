import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { TbReceiptRefund } from 'react-icons/tb';
import { BookingRefundForm } from '../components/BookingRefundForm';
import { useBookingRefundForm } from '@/regionAPI/sl/sl_sales_booking_refund/hooks/useBookingRefundForm';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StepFormLayout } from '@/components';
import SalesStickyFormHeader from '@/features/sales/components/SalesStickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';

export const SalesBookingRefundPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formMethods = useBookingRefundForm();
  const { isTransactionActive, editingId, formData, handleNew, handleSave, activeTab, setActiveTab, saveDraft, loadDraft } = formMethods;

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        <SalesStickyFormHeader
          title="บันทึกคืนเงินมัดจำ"
          icon={TbReceiptRefund}
          onBack={handleGoBack}
          onInquiry={() => navigate('/sales/booking-refund/history')}
          onCancel={handleGoBack}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: 'btn-booking-refund-save',
            editingId,
            onCancel: handleGoBack,
            onSubmit: handleSave,
            onDraft: saveDraft,
            formData,
          }}
          isNew={!editingId}
          saveLabel="บันทึกคืนเงิน"
          docNo={formData.refund_no || '--'}
          docLabel="REFUND NO."
          recorderName={formData.customer_name || '-'}
          recordDate={formData.refund_date || '-'}
          leftActions={null}
        />
      }
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <LineTabs
              tabs={stepItems.map(s => ({
                id: s.id,
                label: s.title,
              }))}
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as any)}
              className="!z-10 !static !border-none !px-0 !pt-0"
            />
          </div>
          <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
            <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic whitespace-nowrap">
              {editingId ? `Edit / ${formData.refund_no}` : 'New Record'}
            </span>
          </div>
        </div>

        <div className="p-6">
          <BookingRefundForm {...formMethods} />
        </div>
      </div>
    </StepFormLayout>
  );
};

export default SalesBookingRefundPage;
