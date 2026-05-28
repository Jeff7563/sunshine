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
    { key: 'customer', label: 'ข้อมูลลูกค้าและรถ' },
    { key: 'accessories', label: 'อุปกรณ์ตกแต่ง' },
    { key: 'pricing', label: 'ราคาจัดไฟแนนซ์' },
    { key: 'activities', label: 'กิจกรรมการขาย' },
    { key: 'payment', label: 'การชำระเงิน' }
  ] as const;

  const tabProps = {
    formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory
  };

  return (
    <div className="space-y-6 pb-24 px-8 pt-8 max-w-7xl mx-auto">
      <StickyFormHeader 
        title={formData.document_no ? `แก้ไขใบจัดไฟแนนซ์: ${formData.document_no}` : 'สร้างใบจัดไฟแนนซ์ใหม่'}
        onSave={handleSubmit}
        onCancel={() => setViewMode('dashboard')}
        saveLabel="บันทึก"
        saveIcon={<FaFloppyDisk />}
      />

      <LineTabs tabs={tabs} activeTab={activeTab} onChange={(k) => setActiveTab(k as any)} />

      <FormSection>
        <div className="p-6">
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
