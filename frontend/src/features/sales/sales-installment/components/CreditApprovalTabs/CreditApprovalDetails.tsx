import React from 'react';
import { TbClipboardCheck } from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import { CREDIT_APPROVAL_TABS } from './constants';
import type { TabKey } from './types';

// Request tabs (read-only)
import { TopSection } from '../CreditRequest/TopSection';
import { OccupationTab } from '../CreditRequest/tabs/OccupationTab';
import { AddressTab } from '../CreditRequest/tabs/AddressTab';
import { ProductDetailsTab } from '../CreditRequest/tabs/ProductDetailsTab';
import { AccessoriesTab } from '../CreditRequest/tabs/AccessoriesTab';
import { GuarantorTab } from '../CreditRequest/tabs/GuarantorTab';
import { ContactTab } from '../CreditRequest/tabs/ContactTab';
import { AttachmentsTab } from '../CreditRequest/tabs/AttachmentsTab';

// Approval tabs
import { ApprovalHistoryTab } from './ApprovalHistoryTab';
import { ApprovalResultTab } from './ApprovalResultTab';

export const CreditApprovalDetails = ({
  formData,
  setFormData,
  activeTab,
  setActiveTab,
  onSave
}: any) => {

  const formState = {
    formData,
    setField: (key: string, value: any) => setFormData((prev: any) => ({ ...prev, [key]: value }))
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'occupation':
        return <OccupationTab formState={formState} readOnly />;
      case 'address':
        return <AddressTab formState={formState} readOnly />;
      case 'productDetails':
        return <ProductDetailsTab formState={formState} readOnly />;
      case 'accessories':
        return <AccessoriesTab formState={formState} readOnly />;
      case 'guarantor':
        return <GuarantorTab formState={formState} readOnly />;
      case 'contact':
        return <ContactTab formState={formState} readOnly />;
      case 'attachments':
        return <AttachmentsTab formState={formState} readOnly />;
      case 'history':
        return <ApprovalHistoryTab />;
      case 'result':
        return <ApprovalResultTab formState={formState} />;
      default:
        return null;
    }
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full flex flex-col bg-white">
      <StickyFormHeader
        title="บันทึกผลการพิจารณาสินเชื่อ"
        icon={TbClipboardCheck}
        onInquiry={() => {
          alert('ค้นหาใบคำขอสินเชื่อ');
        }}
        topOffset="top-[97px]"
        extraActions={
          <button 
            onClick={onSave} 
            className="flex items-center gap-2 h-10 px-6 rounded-xl bg-green-500 text-white font-bold text-sm hover:bg-green-600 transition-colors shadow-sm shadow-green-500/20"
          >
            บันทึกผลการอนุมัติ
          </button>
        }
      />

      <div className="flex-1 flex flex-col min-h-0 bg-gray-50/30">
        <TopSection formState={formState} readOnly />

        <div className="mt-4 px-8 border-b border-gray-200 shrink-0">
          <LineTabs
            className="!static !top-0"
            tabs={CREDIT_APPROVAL_TABS as any}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as TabKey)}
          />
        </div>

        <div className="flex-1 min-h-0 p-8 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
            {renderActiveTab()}
          </div>
        </div>
      </div>
    </div>
  );
};
