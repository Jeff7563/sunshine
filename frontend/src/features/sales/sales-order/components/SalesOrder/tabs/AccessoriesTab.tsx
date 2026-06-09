import React from 'react';
import { SharedAccessoriesForm } from '../../../../components/SharedAccessoriesForm';

export const AccessoriesTab = ({
  formData, setField, activeBranches, setModal, hasCustomer,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  accessories, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {
  return (
    <SharedAccessoriesForm
      accessories={accessories}
      setField={setField}
      removeAccessory={removeAccessory}
      accessoryTotal={accessoryTotal}
      giftTotal={giftTotal}
      giftVat={giftVat}
      nonGiftTotal={nonGiftTotal}
      paidOnBehalf={formData.paidOnBehalf !== undefined ? formData.paidOnBehalf : paidOnBehalf}
      totalWithGift={totalWithGift}
      vehiclePrice={formData.vehiclePrice}
    />
  );
};
