import React from 'react';
import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { PricingTab } from './tabs/PricingTab';
import { ActivitiesTab } from './tabs/ActivitiesTab';
import { PaymentTab } from './tabs/PaymentTab';

export const SalesFinanceForm = ({
  formData, setField, setModalOpen,
  activeTab, setActiveTab,
  newAcc, setNewAcc, addAccessory, removeAccessory,
}: any) => {

  const tabProps = {
    formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory
  };

  return (
    <>
      {activeTab === 'customer' && <CustomerTab {...tabProps} />}
      {activeTab === 'accessories' && <AccessoriesTab {...tabProps} />}
      {activeTab === 'pricing' && <PricingTab {...tabProps} />}
      {activeTab === 'activities' && <ActivitiesTab {...tabProps} />}
      {activeTab === 'payment' && <PaymentTab {...tabProps} />}
    </>
  );
};