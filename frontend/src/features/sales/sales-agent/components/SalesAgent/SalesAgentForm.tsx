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

  const header = (
    <StickyFormHeader
      title="บันทึกการขายส่งเอเย่นต์"
      icon={TbReceipt2}
      onBack={() => setIsFormOpen(false)}
      onSave={handleSave}
      onInquiry={() => {}}
      docNo={formData.saleDocumentNo || '--'}
      docLabel="เลขที่เอกสาร"
      saveLabel="บันทึกข้อมูล"
    />
  );

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <ActionSpeedDial
        actions={['tax_invoice', 'delivery_note', 'tax_dll', 'notes']}
        onAction={(action) => {
        }}
      />
      
      <div className="flex flex-col h-full bg-white">
        {header}
        
        <LineTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as any)}
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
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

