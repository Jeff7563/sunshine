import { SharedAccessoriesForm } from '../../../../components/SharedAccessoriesForm';

export const AccessoriesTab = ({
  formData, setField, activeBranches: _activeBranches, setModal: _setModal, hasCustomer: _hasCustomer,
  setCustomerDetailOpen: _setCustomerDetailOpen, setChassisDetailOpen: _setChassisDetailOpen, navigate: _navigate,
  accessories, newAcc: _newAcc, setNewAcc: _setNewAcc, addAccessory: _addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen: _setPricingDetailOpen, paymentItems: _paymentItems, setCashPaymentRowIdx: _setCashPaymentRowIdx, setCashPaymentOpen: _setCashPaymentOpen
}: any) => {
  return (
    <div className="pb-6 mb-6 border-b border-gray-200">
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
    </div>
  );
};
