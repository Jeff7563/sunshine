import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { MdCreditScore } from 'react-icons/md';
import { TbPlus, TbX, TbBriefcase, TbMapPin, TbAddressBook, TbCar, TbGift, TbUser, TbPaperclip } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';

export default function SalesHirePurchaseRequestPage() {
  const navigate = useNavigate();
  const formState = useCreditRequestForm();
  const { isTransactionActive, editingId, formData, handleNew, handleSave, activeTab, setActiveTab } = formState;

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      formState.setIsTransactionActive(false);
      formState.resetForm();
    },
    backUrl: '/sales/installment/dashboard'
  });

  const roundOptions = [
    { value: 'none', label: 'ไม่ปัด' },
    { value: '1', label: 'ปัด 1 บาท' },
    { value: '5', label: 'ปัด 5 บาท' },
    { value: '10', label: 'ปัด 10 บาท' },
  ];

  const mocks = {
    PRODUCT_TYPE_OPTIONS, BRAND_OPTIONS, MODEL_OPTIONS,
    VARIANT_OPTIONS, COLOR_OPTIONS, SIZE_OPTIONS, CUSTOMER_CAR_USAGE,
    roundOptions, thCls, TableRow
  };

  const tabs = [
    { id: 'occupation', label: 'อาชีพ', icon: TbBriefcase },
    { id: 'address', label: 'ที่อยู่', icon: TbMapPin },
    { id: 'contact', label: 'ช่องทางติดต่อ', icon: TbAddressBook },
    { id: 'product', label: 'รายละเอียดสินค้า', icon: TbCar },
    { id: 'accessories', label: 'ของแถม', icon: TbGift },
    { id: 'guarantor', label: 'ผู้ค้ำประกัน', icon: TbUser },
    { id: 'attachments', label: 'เอกสารแนบ', icon: TbPaperclip },
  ];

  const stepItems = tabs.map(t => ({
    id: t.id,
    title: t.label,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  const CurrentIcon = tabs.find(t => t.id === activeTab)?.icon || TbBriefcase;

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกใบคำขอเช่าซื้อ"
          icon={MdCreditScore}
          onBack={handleGoBack}
          onSave={handleSave}
          onNew={handleNew}
          isNew={!editingId}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          saveLabel="บันทึกใบคำขอ"
          docNo={formData.requestDocNo || '--'}
          docLabel="DOC NO."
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
            <h2 className="text-lg font-bold">{tabs.find(t => t.id === activeTab)?.label}</h2>
          </div>
          <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic">
            {editingId ? `Edit / ${formData.requestDocNo}` : 'New Record'}
          </span>
        </div>

        <div className="p-6">
          <CreditRequestForm 
            formState={formState} 
            mocks={mocks} 
            title="บันทึกใบคำขอเช่าซื้อ" 
            isHirePurchase={true} 
          />
        </div>
      </div>
    </StepFormLayout>
  );
}