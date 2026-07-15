import { useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ScrollToTop, StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import ValuationRequestForm from '../components/ValuationRequestForm';
import { TbReceipt } from 'react-icons/tb';
import { useValuationRequestForm } from '@/regionAPI/sl/sl_sales_valuation/hooks/useValuationRequestForm';
import { Alert } from '@/utils/alerts/sweetalert';
import { saveValuationRequest } from '@/regionAPI/sl/sl_sales_valuation/utils/valuationStorage';

export default function PriceEvaluationRequestPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isPreview = Boolean((location.state as any)?.preview);

  const {
    formData,
    setFormData,
    editingId,
    isTransactionActive,
    setIsTransactionActive,
    resetForm,
    loadEditItem,
    handleNew,
    saveDraft,
    loadDraft,
  } = useValuationRequestForm();

  useEffect(() => {
    const editItem = (location.state as any)?.editItem;
    if (editItem) loadEditItem(editItem);
  }, [location.state, loadEditItem]);

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive && !isPreview && Boolean(editingId),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      resetForm();
    },
    backUrl: '/sales/valuation-request/history',
  });

  const handleSave = (payload: typeof formData) => {
    if (isPreview) return;
    saveValuationRequest(payload, editingId);
    Alert.success('บันทึกสำเร็จ', 'บันทึกคำขอประเมินราคาเรียบร้อยแล้ว').then(() => {
      resetForm();
      navigate('/sales/valuation-request/history');
    });
  };

  return (
    <StepFormLayout
      fullWidth
      header={
        <SalesStickyFormHeader
          fullWidth
          title={isPreview ? 'ดูรายละเอียดคำขอประเมิน' : 'บันทึกขอประเมินราคารถ'}
          icon={TbReceipt}
          onBack={handleGoBack}
          onInquiry={() => navigate('/sales/valuation-request/history')}
          onCancel={handleGoBack}
          onNew={isPreview ? undefined : handleNew}
          newLabel="เพิ่มรายการใหม่"
          notifySave={
            isPreview
              ? undefined
              : {
                  triggerId: 'btn-valuation-request-save',
                  editingId,
                  onCancel: handleGoBack,
                  onSubmit: () => handleSave(formData),
                  onDraft: saveDraft,
                  formData,
                }
          }
          docNo={formData.requestNo || 'รอสร้างอัตโนมัติ'}
          docLabel="REQUEST NO."
          saveLabel="บันทึกข้อมูล"
          leftActions={null}
        />
      }
    >
      <div className="w-full min-w-0 pb-12">
        <ValuationRequestForm
          open
          inline
          readOnly={isPreview}
          onClose={handleGoBack}
          onSave={handleSave}
          formData={formData}
          setFormData={setFormData}
        />
      </div>
      <ScrollToTop />
    </StepFormLayout>
  );
}
