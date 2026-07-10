import { useState } from 'react';
import { MdCreditScore } from 'react-icons/md';
import { TbCar, TbGift, TbPaperclip, TbUserShield, TbPrinter } from 'react-icons/tb';
import { StepFormLayout, Button } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { TopSection } from './TopSection';
import { PriceCalculationTab } from './tabs/PriceCalculationTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { AttachmentsTab } from './tabs/AttachmentsTab';
import { GuarantorTab } from './tabs/GuarantorTab';
import { CreditLookupModals } from './CreditLookupModals';
import { NewCustomerModal } from './NewCustomerModal';

const MAIN_TABS = [
  { id: 'priceCalculation', label: 'คำนวณราคาขาย', icon: TbCar },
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
  const { activeTab, setActiveTab, formData, editingId, handleNew } = formState;

  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);

  const currentTab: MainTabId = (MAIN_TABS.some((t) => t.id === activeTab) ? activeTab : 'priceCalculation') as MainTabId;
  const CurrentIcon = MAIN_TABS.find((t) => t.id === currentTab)?.icon || TbCar;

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
            notifySave={{
              triggerId: 'btn-credit-request-save',
              editingId,
              onCancel: () => setViewMode('dashboard'),
              onSubmit: () => formState.handleSave(() => setViewMode('dashboard')),
              formData,
            }}
            docNo={formData.creditRequestNo || 'รอสร้างอัตโนมัติ'}
            docLabel="เลขที่ใบคำขอ"
            recorderName="ผู้ใช้งานปัจจุบัน"
            recordDate={formData.requestDate || '-'}
            saveLabel="บันทึกข้อมูล"
            leftActions={
              <Button
                variant="outline"
                icon={TbPrinter}
                onClick={() => {
                  window.print();
                }}
              >
                พิมพ์ใบคำขอสินเชื่อ
              </Button>
            }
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

          {/* Tab navigation with visual separation */}
          <div className="px-6 pt-6 pb-2 bg-white border-b-2 border-gray-200 flex items-center">
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {MAIN_TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 font-medium text-sm whitespace-nowrap rounded-t-lg transition-all duration-200 border-b-2 flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'text-primary-600 border-primary-500 bg-primary-50'
                      : 'text-gray-600 border-transparent hover:text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 bg-gray-50/50 p-6 rounded-b-xl overflow-y-auto">
            <div className="flex items-center gap-3 text-zinc-800 mb-8 pb-4 border-b-2 border-gray-200">
              <div className="p-2.5 bg-primary-100 rounded-lg">
                <CurrentIcon className="text-primary-600 w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold">{MAIN_TABS.find((t) => t.id === currentTab)?.label}</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {currentTab === 'priceCalculation' && 'คำนวณและจัดการราคาขายของรถ'}
                  {currentTab === 'accessories' && 'จัดการของแถมเพิ่มเติม'}
                  {currentTab === 'guarantor' && 'เพิ่มผู้ค้ำประกันสำหรับการอนุมัติสินเชื่อ'}
                  {currentTab === 'attachments' && 'แนบเอกสารประกอบการขออนุมัติ'}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {currentTab === 'priceCalculation' && (
                <PriceCalculationTab formState={formState} setModalOpen={formState.setModalOpen} options={options} />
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
