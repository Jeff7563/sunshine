import React from 'react';
import { TbReceipt, TbUser, TbCashBanknote, TbReceiptTax, TbPlus, TbX } from 'react-icons/tb';
import { DepositReceiptForm } from '../components/DepositReceiptForm';
import { useDepositReceiptForm } from '../hooks/useDepositReceiptForm';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { Alert } from '@/utils/sweetalert';

export const DepositReceiptPage: React.FC = () => {
  const formMethods = useDepositReceiptForm();
  const { isTransactionActive, editingId, data, handleNew, handleSave, activeTab, setActiveTab } = formMethods;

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
        <StickyFormHeader
          title="บันทึกรับเงินมัดจำจากลูกหนี้"
          icon={TbReceipt}
          onBack={handleGoBack}
          onSave={handleSave}
          onNew={handleNew}
          isNew={!editingId}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          saveLabel="บันทึกรับเงิน"
          docNo={data.deposit_doc_no || '--'}
          docLabel="DOC NO."
          recorderName={data.customer_name || '-'}
          recordDate={data.deposit_date || '-'}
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
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มสร้างใบรับเงินมัดจำ')}
           />
        )}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            {activeTab === 'reference_and_customer' ? (
              <><TbUser className="text-primary-500 w-6 h-6" /> <h2 className="text-lg font-bold">ข้อมูลอ้างอิงและลูกค้า</h2></>
            ) : activeTab === 'deposit_type' ? (
              <><TbCashBanknote className="text-primary-500 w-6 h-6" /> <h2 className="text-lg font-bold">ประเภทการรับมัดจำ</h2></>
            ) : (
              <><TbReceiptTax className="text-primary-500 w-6 h-6" /> <h2 className="text-lg font-bold">รายละเอียดภาษีและยอดเงิน</h2></>
            )}
          </div>
          <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic">
            {editingId ? `Edit / ${data.deposit_doc_no}` : 'New Record'}
          </span>
        </div>

        <div className="p-6">
          <DepositReceiptForm data={data} onChange={formMethods.setField} activeTab={activeTab} />
        </div>
      </div>
    </StepFormLayout>
  );
};