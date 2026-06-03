import React from 'react';
import { StickyFormHeader, LineTabs } from '@/components';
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
  handleSubmit, setViewMode, editingId
}: any) => {
  const tabs = [
    { id: 'customer', label: 'ข้อมูลลูกค้าและรถ', icon: TbUser },
    { id: 'accessories', label: 'อุปกรณ์ตกแต่ง', icon: TbGift },
    { id: 'pricing', label: 'ราคาจัดไฟแนนซ์', icon: TbCurrencyBaht },
    { id: 'activities', label: 'กิจกรรมการขาย', icon: TbActivity },
    { id: 'payment', label: 'การชำระเงิน', icon: TbReportMoney }
  ];

  const tabProps = {
    formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader 
          icon={TbFileInvoice}
          title="สร้างใบจัดไฟแนนซ์ใหม่"
          onSave={handleSubmit}
          onBack={() => setViewMode('dashboard')}
          saveLabel="บันทึก"
          docNo={formData.document_no}
          docLabel="DOC NO."
          recorderName={(formData as any).created_by || '-'}
          recordDate={formData.booking_date || '-'}
          isNew={!editingId}
        />

        <LineTabs 
          tabs={tabs as any} 
          activeTab={activeTab} 
          onChange={(k) => setActiveTab(k as any)} 
          rightContent={
            <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-medium text-amber-600 uppercase tracking-widest shadow-sm">
              {editingId ? `Edit / ${formData.document_no}` : 'New Record'}
            </span>
          }
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4">
          <div className="max-w-none">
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
