import React from 'react';
import { TbClipboardCheck, TbMapPin, TbCar, TbGift, TbPaperclip, TbFileInvoice, TbShieldCheck, TbPlus, TbX } from 'react-icons/tb';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/sweetalert';

import { FinancialTab } from '../components/tabs/FinancialTab';
import { FeesAndInsuranceTab } from '../components/tabs/FeesAndInsuranceTab';
import { ProductDetailsTab } from '../components/tabs/ProductDetailsTab';
import { AccessoriesTab } from '../components/tabs/AccessoriesTab';
import { AttachmentsTab } from '../components/tabs/AttachmentsTab';
import { TopSection } from '../components/TopSection';
import { LookupModal } from '@/components/forms';

import { useFinanceSalesForm } from '../hooks/useFinanceSalesForm';

export default function FinanceSalesForm({ setViewMode }: { setViewMode?: (mode: string) => void }) {
  const formStateFull = useFinanceSalesForm();
  const { 
    isTransactionActive, editingId, formData, handleNew, handleSave, 
    activeTab, setActiveTab, setField, modalOpen, setModalOpen, handleSetModalOpen 
  } = formStateFull;

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      formStateFull.setIsTransactionActive(false);
      formStateFull.resetForm();
    },
    backUrl: '/sales/finance/dashboard'
  });

  const formState = { formData, setField };

  const tabs = [
    { id: 'financial', label: 'ข้อมูลการเงินและการชำระเงิน', icon: TbFileInvoice },
    { id: 'fees', label: 'ค่าใช้จ่ายและประกันภัย', icon: TbShieldCheck },
    { id: 'product', label: 'รายละเอียดสินค้า', icon: TbCar },
    { id: 'accessories', label: 'ของแถม', icon: TbGift },
    { id: 'attachments', label: 'เอกสารแนบ', icon: TbPaperclip },
  ];

  const stepItems = tabs.map(t => ({
    id: t.id,
    title: t.label,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  const CurrentIcon = tabs.find(t => t.id === activeTab)?.icon || TbClipboardCheck;

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'financial':
        return <FinancialTab formState={formState} setModalOpen={handleSetModalOpen} readOnly={false} />;
      case 'fees':
        return <FeesAndInsuranceTab formState={formState} readOnly={false} />;
      case 'product':
        return <ProductDetailsTab formState={formState} setModalOpen={handleSetModalOpen} readOnly={false} />;
      case 'accessories':
        return <AccessoriesTab formState={formState} readOnly={false} />;
      case 'attachments':
        return <AttachmentsTab formState={formState} readOnly={false} />;
      default:
        return null;
    }
  };

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกใบคำขอจัดไฟแนนซ์"
          icon={TbClipboardCheck}
          onBack={handleGoBack}
          onSave={handleSave}
          onNew={handleNew}
          isNew={!editingId}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          saveLabel="บันทึกข้อมูล"
          docNo={formData.reservationNo || '--'}
          docLabel="เลขที่คำขอ"
          recorderName={formData.customerName || '-'}
          recordDate={'-'}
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
            {editingId ? `Edit / ${formData.reservationNo}` : 'New Record'}
          </span>
        </div>

        <div className="p-6">
          <div className="flex flex-col space-y-6">
            <TopSection formState={formState} readOnly={false} />

            <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
              {renderActiveTab()}
            </div>
          </div>
        </div>
      </div>
      
      <LookupModal
        open={modalOpen.open}
        title={`ค้นหา ${modalOpen.field}`}
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onSelect={(row: any) => setField(modalOpen.field, row.name || row.code)}
        onClose={() => setModalOpen({ field: '', open: false })}
        lazy={false}
      />
    </StepFormLayout>
  );
}