import React from 'react';
import { FormSection, StickyFormHeader, LineTabs } from '@/components';
import { FaFloppyDisk } from 'react-icons/fa6';
import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { PricingTab } from './tabs/PricingTab';
import { ActivitiesTab } from './tabs/ActivitiesTab';
import { PaymentTab } from './tabs/PaymentTab';

export const SalesFinanceForm = ({
  formData, setField, setModalOpen,
  activeTab, setActiveTab,
  newAcc, setNewAcc, addAccessory, removeAccessory,
  handleSubmit, setViewMode
}: any) => {
  const tabs = [
    { id: 'customer', label: 'ข้อมูลลูกค้าและรถ' },
    { id: 'accessories', label: 'อุปกรณ์ตกแต่ง' },
    { id: 'pricing', label: 'ราคาจัดไฟแนนซ์' },
    { id: 'activities', label: 'กิจกรรมการขาย' },
    { id: 'payment', label: 'การชำระเงิน' }
  ];

  const tabProps = {
    formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory
  };

  return (
    <div className="space-y-6 pb-24 px-0 pt-8 w-full max-w-full">
      <StickyFormHeader
        title={formData.document_no ? `แก้ไขใบจัดไฟแนนซ์: ${formData.document_no}` : 'สร้างใบจัดไฟแนนซ์ใหม่'}
        onSave={handleSubmit}
        onCancel={() => setViewMode('dashboard')}
        saveLabel="บันทึก"
        saveIcon={<FaFloppyDisk />}
      />

      <LineTabs tabs={tabs} activeTab={activeTab} onChange={(k) => setActiveTab(k as any)} />

      <FormSection className="w-full" showDivider={false}>
        <div className="p-6 w-full">
          {activeTab === 'customer' && <CustomerTab {...tabProps} />}
          {activeTab === 'accessories' && <AccessoriesTab {...tabProps} />}
          {activeTab === 'pricing' && <PricingTab {...tabProps} />}
          {activeTab === 'activities' && <ActivitiesTab {...tabProps} />}
          {activeTab === 'payment' && <PaymentTab {...tabProps} />}
        </div>
      </FormSection>
    </div>
  );
};
