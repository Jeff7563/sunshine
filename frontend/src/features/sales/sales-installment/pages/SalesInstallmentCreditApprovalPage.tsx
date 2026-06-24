import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { TbClipboardCheck, TbPlus, TbX } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { useCreditApprovalForm } from '../hooks/useCreditApprovalForm';
import { CreditApprovalDetails } from '../components/CreditApprovalTabs/CreditApprovalDetails';
import { CREDIT_APPROVAL_TABS } from '../components/CreditApprovalTabs/constants';

export default function SalesInstallmentCreditApprovalPage() {
  const formState = useCreditApprovalForm();
  const { isTransactionActive, editingId, formData, handleNew, handleSave, activeTab, setActiveTab } = formState;

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      formState.setIsTransactionActive(false);
      formState.resetForm();
    },
    backUrl: '/sales/installment/dashboard'
  });

  const stepItems = CREDIT_APPROVAL_TABS.map(t => ({
    id: t.id,
    title: t.label,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  const CurrentIcon = (CREDIT_APPROVAL_TABS.find(t => t.id === activeTab) as any)?.icon || TbClipboardCheck;

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกผลการพิจารณาสินเชื่อ"
          icon={TbClipboardCheck}
          onBack={handleGoBack}
          onSave={handleSave}
          onNew={handleNew}
          isNew={!editingId}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          saveLabel="บันทึกผลการอนุมัติ"
          docNo={formData.creditRequestNo || '--'}
          docLabel="เลขที่คำขอ"
          recorderName={formData.customerName || '-'}
          recordDate={formData.requestDate || '-'}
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
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มทำรายการ')}
           />
        )}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            <CurrentIcon className="text-primary-500 w-6 h-6" /> 
            <h2 className="text-lg font-bold">{CREDIT_APPROVAL_TABS.find(t => t.id === activeTab)?.label}</h2>
          </div>
          <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic">
            {editingId ? `Edit / ${formData.creditRequestNo}` : 'New Record'}
          </span>
        </div>

        <div className="p-6">
          <CreditApprovalDetails 
            formData={formData} 
            setFormData={formState.setFormData} 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            onSave={handleSave} 
          />
        </div>
      </div>
    </StepFormLayout>
  );
}