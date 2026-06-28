import { useRef } from 'react';
import { PageTitle, ScrollToTop, StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import ValuationRecordForm, { ValuationRecordFormRef } from '../components/ValuationRecordForm';
import { TbPlus, TbClipboardCheck, TbX, TbFileDescription } from 'react-icons/tb';
import { useValuationRecordForm } from '../hooks/useValuationRecordForm';
import { Alert } from '@/utils/sweetalert';
import { BodyText } from '@/components/data-display/Typography';
import { useNavigate } from 'react-router-dom';

export default function PriceEvaluationRecordPage() {
  const STORAGE_KEY = 'sales:valuation-records';
  const navigate = useNavigate();
  const formRef = useRef<ValuationRecordFormRef>(null);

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
  } = useValuationRecordForm();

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
    
    Alert.success('บันทึกสำเร็จ', 'บันทึกผลการประเมินราคาเรียบร้อยแล้ว').then(() => {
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
      id: 'document',
      title: 'ข้อมูลเอกสาร',
      subtitle: 'วันที่, สาขา, ลูกค้า',
      isActive: activeTab === 'document',
      onClick: () => setActiveTab('document')
    },
    {
      id: 'vehicle',
      title: 'ข้อมูลรถยนต์',
      subtitle: 'รุ่นรถ, ทะเบียน, เครื่องยนต์',
      isActive: activeTab === 'vehicle',
      onClick: () => setActiveTab('vehicle')
    },
    {
      id: 'assessment',
      title: 'ผลการประเมิน',
      subtitle: 'สภาพและราคาประเมิน',
      isActive: activeTab === 'assessment',
      onClick: () => setActiveTab('assessment')
    }
  ];

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="บันทึกผลการประเมินราคารถ"
          icon={TbClipboardCheck}
          onBack={handleGoBack}
          onInquiry={() => navigate('/sales/valuation-record/history')}
          onCancel={handleGoBack}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          onSave={handleHeaderSave}
          docNo={formData.evaluationNo || 'รอสร้างอัตโนมัติ'}
          docLabel="EVALUATION NO."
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
                {editingId ? `View Mode / ${formData.evaluationNo}` : 'รายการใหม่'}
            </BodyText>
          </div>
        </div>

        <div className="p-6">
          <ValuationRecordForm
            ref={formRef}
            open={true}
            inline
            onClose={handleGoBack}
            onSave={handleSave}
            formData={formData}
            setFormData={setFormData}
            activeTab={activeTab}
          />
        </div>
      </div>
      <ScrollToTop />
    </StepFormLayout>
  );
}
