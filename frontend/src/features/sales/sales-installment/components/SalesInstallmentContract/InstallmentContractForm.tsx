import React from 'react';
import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { ConditionsTab } from './tabs/ConditionsTab';
import { VehicleTab } from './tabs/VehicleTab';
import { GuaranteesTab } from './tabs/GuaranteesTab';
import { FinanceTab } from './tabs/FinanceTab';
import { DocumentsTab } from './tabs/DocumentsTab';

export const InstallmentContractForm = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  modals, setModal, emptyAccessory,
  activeTab, setActiveTab, setViewMode, handleSubmit, resetForm, editingId
}: any) => {

  const tabProps = {
    formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
    updatePaymentItem, paymentItems,
    guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
    collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
    modals, setModal, emptyAccessory
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
      {activeTab === 'customer' && <CustomerTab {...tabProps} />}
      {activeTab === 'accessories' && <AccessoriesTab {...tabProps} />}
      {activeTab === 'conditions' && <ConditionsTab {...tabProps} />}
      {activeTab === 'vehicle' && <VehicleTab {...tabProps} />}
      {activeTab === 'guarantees' && <GuaranteesTab {...tabProps} />}
      {activeTab === 'finance' && <FinanceTab {...tabProps} />}
      {activeTab === 'documents' && <DocumentsTab {...tabProps} />}
    </div>
  );
};