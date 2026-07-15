import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { TbReceipt } from 'react-icons/tb';
import { DepositReceiptForm } from '../components/DepositReceiptForm';
import { useDepositReceiptForm } from '@/regionAPI/sl/sl_sales_deposit_receipt/hooks/useDepositReceiptForm';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StepFormLayout } from '@/components';
import SalesStickyFormHeader from '@/features/sales/components/SalesStickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';

export const DepositReceiptPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formMethods = useDepositReceiptForm();
  const { isTransactionActive, editingId, data, handleNew, handleSave, activeTab, setActiveTab, saveDraft, loadDraft } = formMethods;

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
    backUrl: '/sales/booking/history' // Adjust appropriately, currently sharing history with booking?
  });

  const stepItems = [
    {
      id: 'reference_and_customer',
      title: 'ข้อมูลอ้างอิงและลูกค้า',
      subtitle: 'ข้อมูลส่วนตัวและอ้างอิงเอกสาร',
      isActive: activeTab === 'reference_and_customer',
      onClick: () => setActiveTab('reference_and_customer')
    },
    {
      id: 'deposit_type',
      title: 'ประเภทการรับมัดจำ',
      subtitle: 'เลือกประเภทค่ามัดจำ (อะไหล่, รถ, ซ่อม)',
      isActive: activeTab === 'deposit_type',
      onClick: () => setActiveTab('deposit_type')
    },
    {
      id: 'tax_and_amount',
      title: 'ข้อมูลภาษีและยอดเงิน',
      subtitle: 'ยอดรวมและใบกำกับภาษี',
      isActive: activeTab === 'tax_and_amount',
      onClick: () => setActiveTab('tax_and_amount')
    }
  ];

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="บันทึกรับเงินมัดจำจากลูกหนี้"
          icon={TbReceipt}
          onBack={handleGoBack}
          onInquiry={() => navigate('/sales/deposit-receipt/history')}
          onCancel={handleGoBack}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: 'btn-deposit-receipt-save',
            editingId,
            onCancel: handleGoBack,
            onSubmit: handleSave,
            onDraft: saveDraft,
            formData: data,
          }}
          isNew={!editingId}
          saveLabel="บันทึกรับเงิน"
          docNo={data.deposit_doc_no || '--'}
          docLabel="DOC NO."
          recorderName={data.customer_name || '-'}
          recordDate={data.deposit_date || '-'}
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
              {editingId ? `Edit / ${data.deposit_doc_no}` : 'New Record'}
            </span>
          </div>
        </div>

        <div className="p-6">
          <DepositReceiptForm data={data} onChange={formMethods.setField} activeTab={activeTab} />
        </div>
      </div>
    </StepFormLayout>
  );
};
