
import { CustomerTab } from './tabs/CustomerTab';
import { PaymentTab } from './tabs/PaymentTab';
import { NotesTab } from './tabs/NotesTab';
import { AgentLookupModals } from './AgentLookupModals';
import CustomerAddressModal from './CustomerAddressModal';

export const SalesAgentForm = ({
  formData, setField,
  activeTab, paymentItems, importExcelRef, handleExcelImportChange,
  updatePaymentItem, removePaymentItem, calculateItemTotals,
  modalStates, setModalOpen,
  lookups,
  activeBranches
}: any) => {

  return (
    <>
      {activeTab === 'customer' && (
        <div className="animate-in fade-in duration-300">
          <CustomerTab formData={formData} setField={setField} setModalOpen={setModalOpen} activeBranches={activeBranches} {...lookups} />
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
          <NotesTab formData={formData} setField={setField} setModalOpen={setModalOpen} {...lookups} />
        </div>
      )}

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
    </>
  );
};
