import React from 'react';
import { CustomerTab } from './SalesOrder/tabs/CustomerTab';
import { AccessoriesTab } from './SalesOrder/tabs/AccessoriesTab';
import { PricingTab } from './SalesOrder/tabs/PricingTab';
import { PaymentTab } from './SalesOrder/tabs/PaymentTab';
import { InsuranceTab } from './SalesOrder/tabs/InsuranceTab';
import { ActivitiesTab } from './SalesOrder/tabs/ActivitiesTab';

export const SalesOrderForm = ({
  formData, setField, accessories,
  editingId, handleNew, handleSave, handleEdit, setViewMode,
  activeTab, setActiveTab, inquiryRows, selectedOrderId,
  activeBranches, setModal, hasCustomer,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen, onNewCustomerClick
}: any) => {

  return (
    <div className="space-y-4">
      {activeTab === 'customer' && (
        <CustomerTab
          formData={formData} setField={setField} activeBranches={activeBranches} 
          setModal={setModal} hasCustomer={hasCustomer}
          setCustomerDetailOpen={setCustomerDetailOpen} setChassisDetailOpen={setChassisDetailOpen} 
          navigate={navigate}
          onNewCustomerClick={onNewCustomerClick}
        />
      )}

      {activeTab === 'accessories' && (
        <AccessoriesTab
          formData={formData} setField={setField}
          accessories={accessories} newAcc={newAcc} setNewAcc={setNewAcc}
          addAccessory={addAccessory} removeAccessory={removeAccessory}
          accessoryTotal={accessoryTotal} giftTotal={giftTotal} giftVat={giftVat} 
          nonGiftTotal={nonGiftTotal} paidOnBehalf={paidOnBehalf} totalWithGift={totalWithGift}
        />
      )}

      {activeTab === 'pricing' && (
        <PricingTab
          formData={formData} setField={setField} setModal={setModal}
          accessoryTotal={accessoryTotal} setPricingDetailOpen={setPricingDetailOpen}
        />
      )}

      {activeTab === 'insurance' && (
        <InsuranceTab
          formData={formData} setField={setField}
        />
      )}

      {activeTab === 'payment' && (
        <PaymentTab
          formData={formData} setField={setField} 
          paymentItems={paymentItems} setCashPaymentRowIdx={setCashPaymentRowIdx} setCashPaymentOpen={setCashPaymentOpen}
        />
      )}
    </div>
  );
};

export default SalesOrderForm;