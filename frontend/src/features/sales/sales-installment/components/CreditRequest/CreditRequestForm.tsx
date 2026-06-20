import { useState } from 'react';
import { createPortal } from 'react-dom';
import { MdCreditScore } from 'react-icons/md';
import { FaFloppyDisk } from 'react-icons/fa6';
import { TbUser, TbCar, TbBriefcase, TbMapPin, TbAddressBook, TbGift, TbPaperclip, TbPlus, TbX } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { StickyFormHeader, StepFormLayout } from '@/components';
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

  const stepItems = [
    { id: 'occupation', title: 'อาชีพ', subtitle: 'ข้อมูลอาชีพและรายได้', isActive: currentTab === 'occupation', onClick: () => setActiveTab('occupation') },
    { id: 'address', title: 'ที่อยู่', subtitle: 'ข้อมูลที่อยู่ปัจจุบัน/ทะเบียนบ้าน', isActive: currentTab === 'address', onClick: () => setActiveTab('address') },
    { id: 'contact', title: 'ช่องทางติดต่อ', subtitle: 'ข้อมูลติดต่ออื่นๆ', isActive: currentTab === 'contact', onClick: () => setActiveTab('contact') },
    { id: 'product', title: 'รายละเอียดสินค้า', subtitle: 'ข้อมูลรถที่จะเช่าซื้อ/จัดไฟแนนซ์', isActive: currentTab === 'product', onClick: () => setActiveTab('product') },
    { id: 'accessories', title: 'ของแถม', subtitle: 'รายการของแถมที่ได้รับ', isActive: currentTab === 'accessories', onClick: () => setActiveTab('accessories') },
    { id: 'guarantor', title: 'ผู้ค้ำประกัน', subtitle: 'ข้อมูลบุคคลค้ำประกัน', isActive: currentTab === 'guarantor', onClick: () => setActiveTab('guarantor') },
    { id: 'attachments', title: 'เอกสารแนบ', subtitle: 'ไฟล์หลักฐานประกอบการขอสินเชื่อ', isActive: currentTab === 'attachments', onClick: () => setActiveTab('attachments') },
  ];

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
            newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
            newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
            docNo={formData.creditRequestNo || 'รอสร้างอัตโนมัติ'}
            docLabel="เลขที่ใบคำขอ"
            recorderName="ผู้ใช้งานปัจจุบัน"
            recordDate={formData.requestDate || '-'}
            saveLabel="บันทึกข้อมูล"
            leftActions={null}
          />
        }
        steps={stepItems}
        tools={null}
      >
        <div className="flex flex-col h-full bg-white relative rounded-xl shadow-sm border border-zinc-200">
          {(!isTransactionActive && !editingId) && (
            <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer rounded-xl"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเปิดใช้งานฟอร์มและเริ่มกรอกข้อมูล')}
            />
          )}

          <TopSection formState={formState} setModalOpen={formState.setModalOpen} mocks={mocks} isHirePurchase={isHirePurchase} isFinance={isFinance} />
          
          <div className="flex-1 min-h-0 bg-gray-50/30 p-8 rounded-b-xl border-t border-gray-100">
            <div className="space-y-4">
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
      </StepFormLayout>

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
