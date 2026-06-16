import { useState } from 'react';
import { createPortal } from 'react-dom';
import { MdCreditScore } from 'react-icons/md';
import { FaFloppyDisk } from 'react-icons/fa6';
import { TbUser, TbCar, TbBriefcase, TbMapPin, TbAddressBook, TbGift, TbPaperclip, TbPlus, TbX } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { StickyFormHeader } from '@/components/layout';
import { LineTabs } from '@/components/navigation/LineTabs';
import { Button } from '@/components';
import { TopSection } from './TopSection';
import { OccupationTab } from './tabs/OccupationTab';
import { AddressTab } from './tabs/AddressTab';
import { ContactTab } from './tabs/ContactTab';
import { ProductDetailsTab } from './tabs/ProductDetailsTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { GuarantorTab } from './tabs/GuarantorTab';
import { AttachmentsTab } from './tabs/AttachmentsTab';

import { CreditLookupModals } from './CreditLookupModals';
import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';

export const CreditRequestForm = ({
  formState, mocks, setViewMode, title = "บันทึกใบคำขอสินเชื่อ", isHirePurchase = false, isFinance = false
}: any) => {
  const {
    activeTab, setActiveTab, formData, isTransactionActive, editingId, handleNew
  } = formState;

  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);

  const currentTab = activeTab || 'occupation';

  const tabs = [
    { id: 'occupation', label: 'อาชีพ', icon: TbBriefcase },
    { id: 'address', label: 'ที่อยู่', icon: TbMapPin },
    { id: 'contact', label: 'ช่องทางติดต่อ', icon: TbAddressBook },
    { id: 'product', label: 'รายละเอียดสินค้า', icon: TbCar },
    { id: 'accessories', label: 'ของแถม', icon: TbGift },
    { id: 'guarantor', label: 'ผู้ค้ำประกัน', icon: TbUser },
    { id: 'attachments', label: 'เอกสารแนบ', icon: TbPaperclip },
  ];

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <div className="flex flex-col h-full bg-white relative">
        {(!isTransactionActive && !editingId) && (
          <div 
            className="absolute inset-x-0 bottom-0 top-[80px] z-50 bg-white/30 cursor-pointer"
            onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเปิดใช้งานฟอร์มและเริ่มกรอกข้อมูล')}
          />
        )}
        <StickyFormHeader
          title={title}
          icon={MdCreditScore}
          onBack={() => setViewMode('dashboard')}
          onSave={isTransactionActive || editingId ? () => alert('บันทึกข้อมูลสำเร็จ!') : undefined}
          onNew={handleNew}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          docNo={formData.creditRequestNo || 'รอสร้างอัตโนมัติ'}
          docLabel="เลขที่ใบคำขอ"
          recorderName="ผู้ใช้งานปัจจุบัน"
          recordDate={formData.requestDate || '-'}
          saveLabel="บันทึกข้อมูล"
          leftActions={null}
        />

        <TopSection formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} isHirePurchase={isHirePurchase} isFinance={isFinance} />
        
        <LineTabs
          tabs={tabs}
          activeTab={currentTab}
          onChange={(id) => setActiveTab(id as any)}
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
            {currentTab === 'occupation' && <OccupationTab formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} />}
            {currentTab === 'address' && <AddressTab formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} />}
            {currentTab === 'contact' && <ContactTab formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} />}
            {currentTab === 'product' && <ProductDetailsTab formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} />}
            {currentTab === 'accessories' && <AccessoriesTab formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} />}
            {currentTab === 'guarantor' && <GuarantorTab formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} />}
            {currentTab === 'attachments' && <AttachmentsTab formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} />}
          </div>
        </div>
      </div>

      <CreditLookupModals {...formState} {...mocks} />

      {isNewCustomerModalOpen && createPortal(
        <ModalFrame
          title="บันทึกโปรไฟล์ลูกค้าใหม่"
          subtitle="กรอกข้อมูลลูกค้าใหม่ เมื่อบันทึกเสร็จแล้ว กดปิดเพื่อกลับมายังหน้าขอสินเชื่อ"
          maxWidth="full"
          onClose={() => setIsNewCustomerModalOpen(false)}
        >
          <CustomerProfilePage isModal={true} />
        </ModalFrame>,
        document.body
      )}
    </div>
  );
};
