import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { MdCreditScore } from 'react-icons/md';
import { FaFloppyDisk } from 'react-icons/fa6';
import { TbFileText, TbUser, TbCar } from 'react-icons/tb';
import { StickyFormHeader } from '@/components/layout';
import { LineTabs } from '@/components/navigation';
import { Button } from '@/components';
import { PriceTab } from './tabs/PriceTab';
import { GuarantorTab } from './tabs/GuarantorTab';
import { InfoTab } from './tabs/InfoTab';
import { CreditLookupModals } from './CreditLookupModals';
import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';

export const CreditRequestForm = ({
  formState, mocks, setViewMode
}: any) => {
  const {
    activeTab, setActiveTab, formData
  } = formState;

  // ── State สำหรับเปิด/ปิด Modal บันทึกลูกค้าใหม่ ──────────────────────
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);

  const currentTab = activeTab === 'price' || activeTab === 'guarantor' ? activeTab : 'info';

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="บันทึกใบคำขอสินเชื่อ"
          icon={MdCreditScore}
          onBack={() => setViewMode('dashboard')}
          docNo={formData.creditRequestNo}
          docLabel="เลขที่ใบคำขอสินเชื่อ"
          recorderName="ผู้ใช้งานปัจจุบัน"
          recordDate={formData.requestDate || '-'}
          extraActions={
            <div className="flex gap-3 items-center w-full justify-between">
              <Button variant="outline" onClick={() => setViewMode('dashboard')}>ยกเลิก</Button>
              <div className="flex gap-3">
                <Button variant="primary" icon={FaFloppyDisk}>
                  บันทึกข้อมูล
                </Button>
              </div>
            </div>
          }
        />

        <LineTabs
          tabs={[
            { id: 'info', label: 'ข้อมูลใบคำขอสินเชื่อ', icon: TbFileText },
            { id: 'price', label: 'รายละเอียดและราคาสินค้า', icon: TbCar },
            { id: 'guarantor', label: 'ผู้ค้ำประกันและหลักทรัพย์', icon: TbUser },
          ]}
          activeTab={currentTab}
          onChange={(id) => setActiveTab(id as any)}
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4">
          {currentTab === 'info' && (
            <InfoTab formState={formState} mocks={mocks} setIsNewCustomerModalOpen={setIsNewCustomerModalOpen} />
          )}
          {currentTab === 'price' && <PriceTab {...formState} {...mocks} />}
          {currentTab === 'guarantor' && <GuarantorTab {...formState} {...mocks} />}
        </div>
      </div>

      <CreditLookupModals {...formState} {...mocks} />

      {/* ── Modal: บันทึกลูกค้าใหม่ ────────────────────────────────────────
          ใช้ createPortal เพื่อ render ที่ document.body โดยตรง
          ทำให้ Modal อยู่เหนือ Navigation Bar และทุก Element ในหน้า
      ──────────────────────────────────────────────────────────────────── */}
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
