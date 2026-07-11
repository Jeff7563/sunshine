import { SharedAccessoriesForm } from '../../../../components/SharedAccessoriesForm';
import { PendingAccessoriesSection } from '../PendingAccessoriesSection';
import type {
  ContractFormSetField,
  ContractOpenAccessoryLookup,
  ContractSetModal,
  SalesInstallmentContractFormData,
} from '../contractFormTypes';
import type { PrFreebieRecord } from '@/regionAPI/pr/pr_freebie/types';

type AccessoriesTabProps = {
  formData: SalesInstallmentContractFormData;
  setField: ContractFormSetField;
  removeAccessory: (id: number) => void;
  accessoryTotal: number;
  giftTotal: number;
  giftVat: number;
  nonGiftTotal: number;
  paidOnBehalf: number;
  totalWithGift: number;
  setModal: ContractSetModal;
  openAccessoryLookup: ContractOpenAccessoryLookup;
  freebieCatalog?: PrFreebieRecord[];
};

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
}: AccessoriesTabProps) => {
  const accessories = formData.accessories || [];
  const setFieldLoose = (field: string, value: unknown) =>
    setField(field as keyof SalesInstallmentContractFormData, value as never);

  return (
    <div className="pb-6 mb-6 border-b border-gray-200 space-y-8">
      <SharedAccessoriesForm
        accessories={accessories}
        setField={setFieldLoose}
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
        setField={setFieldLoose}
        removeAccessory={removeAccessory}
        freebieCatalog={freebieCatalog}
      />
    </div>
  );
};
