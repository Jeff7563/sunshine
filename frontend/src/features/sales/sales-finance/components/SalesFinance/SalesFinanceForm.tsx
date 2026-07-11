import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { PricingTab } from './tabs/PricingTab';
import { ActivitiesTab } from './tabs/ActivitiesTab';
import { PaymentTab } from './tabs/PaymentTab';

export const SalesFinanceForm = ({
  formData,
  setField,
  setModalOpen,
  newAcc,
  setNewAcc,
  addAccessory,
  removeAccessory,
  activeBranches,
  hasCustomer,
  navigate,
  onNewCustomerClick,
  customerLookupData,
}: any) => {
  const tabProps = {
    formData,
    setField,
    setModalOpen,
    newAcc,
    setNewAcc,
    addAccessory,
    removeAccessory,
    activeBranches,
    hasCustomer,
    navigate,
    onNewCustomerClick,
    customerLookupData,
  };

  return (
    <div className="space-y-0">
      <CustomerTab {...tabProps} />
      <AccessoriesTab {...tabProps} />
      <PricingTab {...tabProps} />
      <ActivitiesTab {...tabProps} />
      <PaymentTab {...tabProps} />
    </div>
  );
};
