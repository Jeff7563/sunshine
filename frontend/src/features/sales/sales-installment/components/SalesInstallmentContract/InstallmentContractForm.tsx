
import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { ConditionsTab } from './tabs/ConditionsTab';
import { VehicleTab } from './tabs/VehicleTab';
import { GuaranteesTab } from './tabs/GuaranteesTab';
import { FinanceTab } from './tabs/FinanceTab';
import { DocumentsTab } from './tabs/DocumentsTab';

export const InstallmentContractForm = ({
  formData, set, setField, activeBranches,
  removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  setModal, openAccessoryLookup, freebieCatalog, activeTab, grandTotal,
}: any) => {

  return (
    <div className="space-y-4">
      {activeTab === 'customer' && <CustomerTab formData={formData} set={set} activeBranches={activeBranches} setModal={setModal} />}
      {activeTab === 'accessories' && (
        <AccessoriesTab
          formData={formData}
          setField={setField}
          removeAccessory={removeAccessory}
          accessoryTotal={accessoryTotal}
          giftTotal={giftTotal}
          giftVat={giftVat}
          nonGiftTotal={nonGiftTotal}
          paidOnBehalf={paidOnBehalf}
          totalWithGift={totalWithGift}
          setModal={setModal}
          openAccessoryLookup={openAccessoryLookup}
          freebieCatalog={freebieCatalog}
        />
      )}
      {activeTab === 'conditions' && <ConditionsTab formData={formData} set={set} grandTotal={grandTotal} setModal={setModal} />}
      {activeTab === 'vehicle' && <VehicleTab formData={formData} set={set} accessoryTotal={accessoryTotal} />}
      {activeTab === 'guarantees' && <GuaranteesTab guarantors={guarantors} selectedG={selectedG} updateGuarantor={updateGuarantor} addGuarantor={addGuarantor} removeGuarantor={removeGuarantor} setSelectedG={setSelectedG} collaterals={collaterals} selectedC={selectedC} updateCollateral={updateCollateral} addCollateral={addCollateral} removeCollateral={removeCollateral} setSelectedC={setSelectedC} />}
      {activeTab === 'finance' && <FinanceTab formData={formData} set={set} paymentItems={paymentItems} updatePaymentItem={updatePaymentItem} />}
      {activeTab === 'documents' && <DocumentsTab />}
    </div>
  );
};
