import { CustomerTab } from './SalesOrder/tabs/CustomerTab';
import { AccessoriesTab } from './SalesOrder/tabs/AccessoriesTab';
import { PricingTab } from './SalesOrder/tabs/PricingTab';
import { PaymentTab } from './SalesOrder/tabs/PaymentTab';
import { InsuranceTab } from './SalesOrder/tabs/InsuranceTab';

export const SalesOrderForm = ({
  formData, setField, accessories,
  activeBranches, setModal, hasCustomer, customerLookupData,
  bookingLookupData, quotationLookupData, chassisLookupData, paymentMethodLookupData,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen, onNewCustomerClick
}: any) => {
  const tabProps = {
    formData,
    setField,
    activeBranches,
    setModal,
    hasCustomer,
    customerLookupData,
    bookingLookupData,
    quotationLookupData,
    chassisLookupData,
    paymentMethodLookupData,
    setCustomerDetailOpen,
    setChassisDetailOpen,
    navigate,
    newAcc,
    setNewAcc,
    addAccessory,
    removeAccessory,
    accessoryTotal,
    giftTotal,
    giftVat,
    nonGiftTotal,
    paidOnBehalf,
    totalWithGift,
    setPricingDetailOpen,
    paymentItems,
    setCashPaymentRowIdx,
    setCashPaymentOpen,
    onNewCustomerClick,
  };

  return (
    <div className="space-y-0">
      <CustomerTab {...tabProps} />
      <AccessoriesTab {...tabProps} accessories={accessories} />
      <PricingTab {...tabProps} />
      <InsuranceTab {...tabProps} />
      <PaymentTab {...tabProps} />
    </div>
  );
};

export default SalesOrderForm;
