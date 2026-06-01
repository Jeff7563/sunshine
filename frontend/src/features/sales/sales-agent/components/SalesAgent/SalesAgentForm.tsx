import React from 'react';
import { TbUser, TbReportMoney, TbFileText, TbReceipt2 } from 'react-icons/tb';
import { CustomerTab } from './tabs/CustomerTab';
import { PaymentTab } from './tabs/PaymentTab';
import { NotesTab } from './tabs/NotesTab';
import { AgentLookupModals } from './AgentLookupModals';
import CustomerAddressModal from './CustomerAddressModal';
import { StickyFormHeader } from '@/components/layout';
import { LineTabs } from '@/components/navigation/LineTabs';
import ActionSpeedDial from '@/components/navigation/ActionSpeedDial';

export const SalesAgentForm = ({
  formData, setField,
  activeTab, setActiveTab,
  paymentItems, importExcelRef, handleExcelImportChange,
  updatePaymentItem, removePaymentItem, calculateItemTotals,
  modalStates, setModalOpen,
  handleSave, setIsFormOpen,
  lookups, // Object containing all lookup data
  activeBranches
}: any) => {

  const tabs = [
    { id: 'customer', label: 'ผู้ซื้อสินค้า',    icon: TbUser },
    { id: 'payment',  label: 'รายการสินค้า',     icon: TbReportMoney, badge: paymentItems?.length > 0 ? paymentItems.length : undefined },
    { id: 'notes',    label: 'บันทึกเพิ่มเติม', icon: TbFileText },
  ];

  return (
    <div className="min-h-screen bg-white pb-20 print:bg-white relative">
      <ActionSpeedDial
        actions={['tax_invoice', 'delivery_note', 'tax_dll', 'notes']}
        onAction={(action) => {
          console.log('Action triggered:', action);
          // TODO: Implement actual printing/action logic
        }}
      />
      <div className="w-full p-6 space-y-6">
        <StickyFormHeader
          title="บันทึกการขายส่งเอเยนต์"
          icon={TbReceipt2}
          onBack={() => setIsFormOpen(false)}
          onSave={handleSave}
          onInquiry={() => console.log('Inquiry Clicked')}
          docNo={formData.saleDocumentNo || '--'}
          docLabel="เลขที่เอกสาร"
          saveLabel="บันทึกข้อมูล"
        />

        <LineTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          className="!top-[88px] !px-0 bg-transparent"
        />

        {/* Content */}
        <div className="pt-2">
          {activeTab === 'customer' && (
            <div className="animate-in fade-in duration-300">
              <CustomerTab formData={formData} setField={setField} setModalOpen={setModalOpen} activeBranches={activeBranches} />
            </div>
          )}
          {activeTab === 'payment' && (
            <div className="animate-in fade-in duration-300">
              <PaymentTab
                formData={formData} setField={setField} setModalOpen={setModalOpen}
                paymentItems={paymentItems} importExcelRef={importExcelRef}
                handleExcelImportChange={handleExcelImportChange}
                updatePaymentItem={updatePaymentItem} removePaymentItem={removePaymentItem}
                calculateItemTotals={calculateItemTotals}
              />
            </div>
          )}
          {activeTab === 'notes' && (
            <div className="animate-in fade-in duration-300">
              <NotesTab formData={formData} setField={setField} setModalOpen={setModalOpen} />
            </div>
          )}
        </div>
      </div>

      <AgentLookupModals
        modalStates={modalStates} setModalOpen={setModalOpen} setField={setField}
        {...lookups}
      />
      <CustomerAddressModal
        open={modalStates.customerAddressModalOpen}
        onClose={() => setModalOpen('customerAddressModalOpen', false)}
        formData={formData}
        setField={setField}
      />
    </div>
  );
};
