import React from 'react';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import { TbFileInvoice, TbUser, TbGift, TbCurrencyBaht, TbActivity, TbReportMoney } from 'react-icons/tb';
import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { PricingTab } from './tabs/PricingTab';
import { ActivitiesTab } from './tabs/ActivitiesTab';
import { PaymentTab } from './tabs/PaymentTab';

export const SalesFinanceForm = ({
  formData, setField, setModalOpen,
  activeTab, setActiveTab,
  newAcc, setNewAcc, addAccessory, removeAccessory,
  handleSubmit, setViewMode, onNew, onInquiry
}: any) => {
  const tabs = [
    { id: 'customer', label: 'รายละเอียดผู้ซื้อรถ', icon: TbUser },
    { id: 'accessories', label: 'อุปกรณ์ + ของแถม', icon: TbGift },
    { id: 'pricing', label: 'สรุปการขายไฟแนนซ์', icon: TbCurrencyBaht },
    { id: 'activities', label: 'กิจกรรมและเอกสาร', icon: TbActivity },
    { id: 'payment', label: 'สรุปรายการเก็บเงิน', icon: TbReportMoney }
  ];

  const tabProps = {
    formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          icon={TbFileInvoice}
          title={formData.document_no ? `แก้ไขใบจัดไฟแนนซ์: ${formData.document_no}` : 'สร้างใบจัดไฟแนนซ์ใหม่'}
          onSave={handleSubmit}
          onNew={onNew}
          onInquiry={onInquiry}
          onBack={() => setViewMode('dashboard')}
          saveLabel="บันทึก"
          recorderName={formData.created_by || '-'}
          recordDate={formData.date || formData.booking_date || '-'}
          docNo={formData.document_no || '--'}
          docLabel="DOC NO."
          isNew={!formData.document_no}
        />

        <LineTabs
          tabs={tabs as any}
          activeTab={activeTab}
          onChange={(k) => setActiveTab(k as any)}
          rightContent={
            <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-medium text-amber-600 uppercase tracking-widest shadow-sm">
              {formData.document_no ? `Edit / ${formData.document_no}` : 'New Record'}
            </span>
          }
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
            {activeTab === 'customer' && <CustomerTab {...tabProps} />}
            {activeTab === 'accessories' && <AccessoriesTab {...tabProps} />}
            {activeTab === 'pricing' && <PricingTab {...tabProps} />}
            {activeTab === 'activities' && <ActivitiesTab {...tabProps} />}
            {activeTab === 'payment' && <PaymentTab {...tabProps} />}
          </div>
        </div>
      </div>
    </div>
  );
};
