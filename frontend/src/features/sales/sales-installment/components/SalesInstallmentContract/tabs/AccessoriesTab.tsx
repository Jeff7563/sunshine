import { SharedAccessoriesForm } from '../../../../components/SharedAccessoriesForm';
import { PendingAccessoriesSection } from '../PendingAccessoriesSection';

export const AccessoriesTab = ({
  formData,
  setField,
  removeAccessory,
  accessoryTotal,
  giftTotal,
  giftVat,
  nonGiftTotal,
  paidOnBehalf,
  totalWithGift,
  setModal,
  openAccessoryLookup,
  freebieCatalog,
}: any) => {
  const accessories = formData.accessories || [];

  return (
    <div className="pb-6 mb-6 border-b border-gray-200 space-y-8">
      <SharedAccessoriesForm
        accessories={accessories}
        setField={setField}
        removeAccessory={removeAccessory}
        accessoryTotal={accessoryTotal}
        giftTotal={giftTotal}
        giftVat={giftVat}
        nonGiftTotal={nonGiftTotal}
        paidOnBehalf={paidOnBehalf}
        totalWithGift={totalWithGift}
        vehiclePrice={formData.vehicle_price ?? 0}
        isFinance
        vehiclePriceWithAccessories={(formData.vehicle_price ?? 0) + accessoryTotal}
        onOpenAccessoryLookup={openAccessoryLookup}
        onOpenFreebieSet={() => setModal('freebie_set', true)}
        freebieCatalog={freebieCatalog}
        showGiftStatus
      />

      <PendingAccessoriesSection
        accessories={accessories}
        setField={setField}
        removeAccessory={removeAccessory}
        freebieCatalog={freebieCatalog}
      />
    </div>
  );
};
