import { useState } from 'react';
import { MdCreditScore } from 'react-icons/md';
import { TbCalculator, TbCar, TbGift, TbPaperclip, TbPlus, TbUserShield, TbX, TbDeviceFloppy, TbSearch } from 'react-icons/tb';
import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { CreditApprovalFooter } from '../CreditApprovalTabs/CreditApprovalFooter';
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
  const [showDraftDropdown, setShowDraftDropdown] = useState(false);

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
            extraActions={
              <div className="flex gap-2 relative">
                <button
                  type="button"
                  onClick={() => formState.saveDraft()}
                  title="บันทึกข้อมูลร่างลงในเครื่อง"
                  className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-50"
                >
                  <TbDeviceFloppy size={15} />
                  บันทึกฉบับร่าง
                </button>

                {formState.drafts && formState.drafts.length > 0 && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowDraftDropdown(p => !p)}
                      title="เลือกโหลดข้อมูลฉบับร่างที่เคยบันทึกไว้"
                      className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-50"
                    >
                      <TbSearch size={15} />
                      โหลดฉบับร่าง ({formState.drafts.length})
                    </button>
                    
                    {showDraftDropdown && (
                      <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-2 max-h-60 overflow-y-auto">
                        <p className="text-xs font-bold text-gray-500 p-2 border-b border-gray-100">รายการฉบับร่าง</p>
                        <ul className="divide-y divide-gray-100">
                          {formState.drafts.map((d: any) => (
                            <li key={d.id} className="p-2 hover:bg-gray-50 flex items-center justify-between text-xs cursor-pointer group rounded-lg">
                              <span className="flex-1 truncate pr-2 text-gray-700 hover:text-primary-600 font-medium" onClick={() => {
                                formState.loadDraft(d);
                                setShowDraftDropdown(false);
                              }}>
                                {d.draftName}
                              </span>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  formState.deleteDraft(d.id);
                                }}
                                className="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                title="ลบแบบร่าง"
                              >
                                <TbX size={14} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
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

          <CreditApprovalFooter
            onSave={() => formState.handleSave(() => setViewMode('dashboard'))}
            onUnlock={() => {}}
            onClose={() => setViewMode('dashboard')}
            canUnlock={false}
            showUnlock={false}
            saveLabel="บันทึกข้อมูล"
          />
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
