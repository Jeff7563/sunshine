import { useRef } from 'react';
import { PageTitle, ScrollToTop, StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import ValuationRequestForm, { ValuationRequestFormRef } from '../components/ValuationRequestForm';
import { TbPlus, TbReceipt, TbX } from 'react-icons/tb';
import { useValuationRequestForm } from '../hooks/useValuationRequestForm';
import { Alert } from '@/utils/sweetalert';
import { BodyText } from '@/components/data-display/Typography';
import { useNavigate } from 'react-router-dom';

export default function PriceEvaluationRequestPage() {
  const STORAGE_KEY = 'sales:valuation-requests';
  const navigate = useNavigate();
  const formRef = useRef<ValuationRequestFormRef>(null);

  const {
    formData,
    setFormData,
    activeTab,
    setActiveTab,
    editingId,
    isTransactionActive,
    setIsTransactionActive,
    resetForm,
    handleNew
  } = useValuationRequestForm();

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      resetForm();
    },
    backUrl: '/sales/valuation-request/history'
  });

  const handleSave = (payload: any) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const items = raw ? JSON.parse(raw) : [];
      const next = [{ id: Date.now(), ...payload }, ...items];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) { console.error(e); }
    
    Alert.success('บันทึกสำเร็จ', 'บันทึกคำขอประเมินราคาเรียบร้อยแล้ว').then(() => {
        resetForm();
        navigate('/sales/valuation-request/history');
    });
  };

  const handleHeaderSave = () => {
    if (formRef.current) {
      formRef.current.submit();
    }
  };

  const stepItems = [
    {
      id: 'general',
      title: 'ข้อมูลทั่วไป',
      subtitle: 'บันทึกรายละเอียดคำขอ',
      isActive: activeTab === 'general',
      onClick: () => setActiveTab('general')
    }
  ];

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="สร้างคำขอประเมินราคารถ"
          icon={TbReceipt}
          onBack={handleGoBack}
          onInquiry={() => navigate('/sales/valuation-request/history')}
          onCancel={handleGoBack}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          onSave={handleHeaderSave}
          docNo={formData.requestNo || 'รอสร้างอัตโนมัติ'}
          docLabel="REQUEST NO."
          saveLabel="บันทึกข้อมูล"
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
            <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic whitespace-nowrap">
                {editingId ? `View Mode / ${formData.requestNo}` : 'รายการใหม่'}
            </BodyText>
          </div>
        </div>

        <div className="p-6">
          <ValuationRequestForm
            ref={formRef}
            open={true}
            inline
            onClose={handleGoBack}
            onSave={handleSave}
            formData={formData}
            setFormData={setFormData}
          />
        </div>
      </div>
      <ScrollToTop />
    </StepFormLayout>
  );
}
