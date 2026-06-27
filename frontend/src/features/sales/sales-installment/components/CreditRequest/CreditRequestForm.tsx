import { useState } from 'react';
import { MdCreditScore } from 'react-icons/md';
import { TbCalculator, TbCar, TbGift, TbPaperclip, TbPlus, TbUserShield, TbX } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { TopSection } from './TopSection';
import { PriceCalculationTab } from './tabs/PriceCalculationTab';
import { ProductDetailsTab } from './tabs/ProductDetailsTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { AttachmentsTab } from './tabs/AttachmentsTab';
import { GuarantorTab } from './tabs/GuarantorTab';
import { CreditLookupModals } from './CreditLookupModals';
import { NewCustomerModal } from './NewCustomerModal';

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
          <StickyFormHeader
            title={title}
            icon={MdCreditScore}
            onBack={() => setViewMode('dashboard')}
            onSave={isTransactionActive || editingId ? () => formState.handleSave(() => setViewMode('dashboard')) : undefined}
            onNew={handleNew}
            newLabel={isTransactionActive || editingId ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
            newIcon={isTransactionActive || editingId ? TbX : TbPlus}
            docNo={formData.creditRequestNo || 'รอสร้างอัตโนมัติ'}
            docLabel="เลขที่ใบคำขอ"
            recorderName="ผู้ใช้งานปัจจุบัน"
            recordDate={formData.requestDate || '-'}
            saveLabel="บันทึกข้อมูล"
            leftActions={null}
          />
        }
        steps={[]}
        tools={null}
      >
        <div className="flex flex-col h-full bg-white relative rounded-xl shadow-sm border border-zinc-200">
          {(!isTransactionActive && !editingId) && (
            <div
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer rounded-xl"
              onClick={() =>
                Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเปิดใช้งานฟอร์มและเริ่มกรอกข้อมูล')
              }
            />
          )}

          <TopSection
            formState={formState}
            setModalOpen={formState.setModalOpen}
            options={options}
            isHirePurchase={isHirePurchase}
            isFinance={isFinance}
            onNewCustomer={() => setIsNewCustomerModalOpen(true)}
          />

          {/* Horizontal tabs */}
          <div className="px-6 border-b border-zinc-100 flex gap-1 overflow-x-auto">
            {MAIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors -mb-px ${
                    isActive
                      ? 'border-primary-500 text-primary-700 bg-primary-50/30'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-primary-500' : 'text-gray-400'}`} />
                  {tab.label}
                </button>
              );
            })}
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
    </div>
  );
};
