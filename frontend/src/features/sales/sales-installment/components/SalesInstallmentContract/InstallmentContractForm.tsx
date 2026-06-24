
import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { ConditionsTab } from './tabs/ConditionsTab';
import { VehicleTab } from './tabs/VehicleTab';
import { GuaranteesTab } from './tabs/GuaranteesTab';
import { FinanceTab } from './tabs/FinanceTab';
import { DocumentsTab } from './tabs/DocumentsTab';

export const InstallmentContractForm = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  setModal, activeTab
}: any) => {

  return (
    <div className="space-y-4">
      {activeTab === 'customer' && <CustomerTab formData={formData} set={set} activeBranches={activeBranches} setModal={setModal} />}
      {activeTab === 'accessories' && <AccessoriesTab formData={formData} set={set} newAcc={newAcc} setNewAcc={setNewAcc} addAccessory={addAccessory} removeAccessory={removeAccessory} accessoryTotal={accessoryTotal} />}
      {activeTab === 'conditions' && <ConditionsTab formData={formData} set={set} />}
      {activeTab === 'vehicle' && <VehicleTab formData={formData} set={set} accessoryTotal={accessoryTotal} />}
      {activeTab === 'guarantees' && <GuaranteesTab guarantors={guarantors} selectedG={selectedG} updateGuarantor={updateGuarantor} addGuarantor={addGuarantor} removeGuarantor={removeGuarantor} setSelectedG={setSelectedG} collaterals={collaterals} selectedC={selectedC} updateCollateral={updateCollateral} addCollateral={addCollateral} removeCollateral={removeCollateral} setSelectedC={setSelectedC} />}
      {activeTab === 'finance' && <FinanceTab formData={formData} set={set} paymentItems={paymentItems} updatePaymentItem={updatePaymentItem} />}
      {activeTab === 'documents' && <DocumentsTab />}
    </div>
  );
};
