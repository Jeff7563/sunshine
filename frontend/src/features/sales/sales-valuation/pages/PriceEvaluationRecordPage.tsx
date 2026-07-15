import { useRef, useEffect } from 'react';

import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { ScrollToTop, StepFormLayout, Button } from '@/components';

import { SalesStickyFormHeader } from '@/features/sales/components';

import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';

import ValuationRecordForm, { ValuationRecordFormRef } from '../components/ValuationRecordForm';

import { TbBan, TbClipboardCheck } from 'react-icons/tb';

import { useValuationRecordForm } from '@/regionAPI/sl/sl_sales_valuation/hooks/useValuationRecordForm';

import { Alert } from '@/utils/alerts/sweetalert';

import { saveValuationRecord } from '@/regionAPI/sl/sl_sales_valuation/utils/valuationStorage';



export default function PriceEvaluationRecordPage() {

  const navigate = useNavigate();

  const location = useLocation();

  const [searchParams] = useSearchParams();

  const formRef = useRef<ValuationRecordFormRef>(null);



  const {

    formData,

    setFormData,

    editingId,

    isTransactionActive,

    setIsTransactionActive,

    viewMode,

    resetForm,

    loadEditItem,

    loadFromRequest,

    handleNew,

    saveDraft,

    loadDraft,

  } = useValuationRecordForm();



  const isPreview = Boolean((location.state as any)?.preview);

  const fromRequest = (location.state as any)?.fromRequest;

  const canEdit = !isPreview && !viewMode;



  useEffect(() => {

    const editItem = (location.state as any)?.editItem;

    if (editItem) loadEditItem(editItem, isPreview);

    else if (fromRequest) loadFromRequest(fromRequest);

  }, [location.state, loadEditItem, loadFromRequest, isPreview, fromRequest]);



  useEffect(() => {

    const draftId = searchParams.get('draftId');

    if (draftId) {

      loadDraft(draftId);

    }

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, []);



  const { handleGoBack } = useLeaveConfirmation({

    shouldConfirm: isTransactionActive && canEdit,

    onConfirmLeave: () => {

      setIsTransactionActive(false);

      resetForm();

    },

    backUrl: '/sales/valuation-request/history',

  });



  const persistRecord = (payload: typeof formData) => {

    saveValuationRecord(payload, editingId);

    Alert.success('บันทึกสำเร็จ', 'บันทึกผลการประเมินราคาเรียบร้อยแล้ว').then(() => {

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

          title={isPreview || viewMode ? 'ดูรายละเอียดผลประเมิน' : 'บันทึกผลการประเมินราคารถ'}

          icon={TbClipboardCheck}

          onBack={handleGoBack}

          onInquiry={() => navigate('/sales/valuation-request/history')}

          onCancel={handleGoBack}

          onNew={canEdit ? handleNew : undefined}

          newLabel="เพิ่มรายการใหม่"

          extraActions={

            canEdit ? (

              <Button variant="danger-solid" onClick={() => formRef.current?.reject()} icon={TbBan}>

                ไม่ให้เลือก (Reject)

              </Button>

            ) : undefined

          }

          notifySave={

            canEdit

              ? {

                  triggerId: 'btn-valuation-record-save',

                  editingId,

                  onCancel: handleGoBack,

                  onSubmit: () => persistRecord(formData),

                  onDraft: saveDraft,

                  formData,

                }

              : undefined

          }

          docNo={formData.evaluationNo || 'รอสร้างอัตโนมัติ'}

          docLabel="EVALUATION NO."

          saveLabel="บันทึกข้อมูล"

          leftActions={null}

        />

      }

    >

      <div className="w-full min-w-0 pb-12">

        <ValuationRecordForm

          ref={formRef}

          open

          inline

          readOnly={isPreview || viewMode}

          onClose={handleGoBack}

          onSave={persistRecord}

          onReject={persistRecord}

          formData={formData}

          setFormData={setFormData}

        />

      </div>

      <ScrollToTop />

    </StepFormLayout>

  );

}

