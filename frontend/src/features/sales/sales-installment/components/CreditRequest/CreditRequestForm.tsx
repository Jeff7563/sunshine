import { useState } from 'react';
import { MdCreditScore } from 'react-icons/md';
import { TbCalculator, TbCar, TbGift, TbPaperclip, TbPlus, TbUserShield, TbX } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { StepFormLayout, Button } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { TopSection } from './TopSection';
import { PriceCalculationTab } from './tabs/PriceCalculationTab';
import { ProductDetailsTab } from './tabs/ProductDetailsTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { AttachmentsTab } from './tabs/AttachmentsTab';
import { GuarantorTab } from './tabs/GuarantorTab';
import { CreditLookupModals } from './CreditLookupModals';
import { NewCustomerModal } from './NewCustomerModal';
import NotifySave from '@/components/notifysave/NotifySave';

const MAIN_TABS = [
  { id: 'price_calculation', label: 'คำนวณราคาขาย', icon: TbCalculator },
  { id: 'product', label: 'รายละเอียดสินค้า', icon: TbCar },
  { id: 'accessories', label: 'ของแถม', icon: TbGift },
  { id: 'guarantor', label: 'ผู้ค้ำประกัน', icon: TbUserShield },
  { id: 'attachments', label: 'เอกสารแนบ', icon: TbPaperclip },
] as const;

type MainTabId = (typeof MAIN_TABS)[number]['id'];

export const CreditRequestForm = ({
  formState,
  options,
  setViewMode,
  title = 'บันทึกใบคำขอสินเชื่อ',
  isHirePurchase = false,
  isFinance = false,
}: any) => {
  const { activeTab, setActiveTab, formData, isTransactionActive, editingId, handleNew } = formState;

  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);

  const currentTab: MainTabId = (MAIN_TABS.some((t) => t.id === activeTab) ? activeTab : 'price_calculation') as MainTabId;
  const CurrentIcon = MAIN_TABS.find((t) => t.id === currentTab)?.icon || TbCalculator;

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <StepFormLayout
        header={
          <SalesStickyFormHeader
            title={title}
            icon={MdCreditScore}
            onBack={() => setViewMode('dashboard')}
            onInquiry={() => setViewMode('dashboard')}
            onCancel={() => setViewMode('dashboard')}
            onNew={handleNew}
            newLabel="เพิ่มรายการใหม่"
            onSave={() => {
              const btn = document.getElementById('btn-credit-request-save');
              if (btn) btn.click();
            }}
            docNo={formData.creditRequestNo || 'รอสร้างอัตโนมัติ'}
            docLabel="เลขที่ใบคำขอ"
            recorderName="ผู้ใช้งานปัจจุบัน"
            recordDate={formData.requestDate || '-'}
            saveLabel="บันทึกข้อมูล"
            leftActions={null}
          />
        }
      >
        <div className="flex flex-col h-full bg-white relative rounded-xl shadow-sm border border-zinc-200">

          <TopSection
            formState={formState}
            setModalOpen={formState.setModalOpen}
            options={options}
            isHirePurchase={isHirePurchase}
            isFinance={isFinance}
            onNewCustomer={() => setIsNewCustomerModalOpen(true)}
          />

          {/* Horizontal tabs using LineTabs */}
          <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <LineTabs
                tabs={MAIN_TABS.map(t => ({
                  id: t.id,
                  label: t.label,
                }))}
                activeTab={activeTab}
                onChange={(id) => setActiveTab(id as any)}
                className="!z-10 !static !border-none !px-0 !pt-0"
              />
            </div>
          </div>

          <div className="flex-1 min-h-0 bg-gray-50/30 p-6 rounded-b-xl">
            <div className="flex items-center gap-2 text-zinc-800 mb-4">
              <CurrentIcon className="text-primary-500 w-5 h-5" />
              <h2 className="text-base font-bold">{MAIN_TABS.find((t) => t.id === currentTab)?.label}</h2>
            </div>

            <div className="space-y-4">
              {currentTab === 'price_calculation' && (
                <PriceCalculationTab formState={formState} setModalOpen={formState.setModalOpen} options={options} />
              )}
              {currentTab === 'product' && (
                <ProductDetailsTab formState={formState} setModalOpen={formState.setModalOpen} options={options} />
              )}
              {currentTab === 'accessories' && (
                <AccessoriesTab formState={formState} setModalOpen={formState.setModalOpen} options={options} />
              )}
              {currentTab === 'attachments' && (
                <AttachmentsTab formState={formState} setModalOpen={formState.setModalOpen} options={options} />
              )}
              {currentTab === 'guarantor' && (
                <GuarantorTab formState={formState} setModalOpen={formState.setModalOpen} options={options} />
              )}
            </div>
          </div>
        </div>
      </StepFormLayout>

      <CreditLookupModals {...formState} {...options} />

      <NewCustomerModal
        open={isNewCustomerModalOpen}
        onClose={() => setIsNewCustomerModalOpen(false)}
        formState={formState}
        setModalOpen={formState.setModalOpen}
        options={options}
      />

      <NotifySave 
        hideButtons={true} 
        triggerId="btn-credit-request-save" 
        editingId={editingId} 
        onCancel={() => setViewMode('dashboard')} 
        onSubmit={() => formState.handleSave(() => setViewMode('dashboard'))} 
        formData={formData} 
      />
    </div>
  );
};
