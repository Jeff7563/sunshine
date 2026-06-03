
import { StickyFormHeader, LineTabs } from '@/components';
import { TbFileInvoice } from 'react-icons/tb';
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
    <div className="space-y-6 pb-24 px-8 pt-8">
      <StickyFormHeader
        icon={TbFileInvoice}
        title={formData.document_no ? `แก้ไขใบจัดไฟแนนซ์: ${formData.document_no}` : 'สร้างใบจัดไฟแนนซ์ใหม่'}
        onSave={handleSubmit}
        onNew={onNew}
        onInquiry={onInquiry}
        onBack={() => setViewMode('dashboard')}
        saveLabel="บันทึก"
      />

      <LineTabs tabs={tabs} activeTab={activeTab} onChange={(k) => setActiveTab(k as any)} />

      <div className="bg-white rounded-b-[2rem] shadow-sm border border-gray-100 border-t-0 p-8 min-h-[500px]">
        <div className="max-w-none">
          {activeTab === 'customer' && <CustomerTab {...tabProps} />}
          {activeTab === 'accessories' && <AccessoriesTab {...tabProps} />}
          {activeTab === 'pricing' && <PricingTab {...tabProps} />}
          {activeTab === 'activities' && <ActivitiesTab {...tabProps} />}
          {activeTab === 'payment' && <PaymentTab {...tabProps} />}
        </div>
      </div>
    </div>
  );
};
