import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { ConditionsTab } from './tabs/ConditionsTab';
import { VehicleTab } from './tabs/VehicleTab';
import { GuaranteesTab } from './tabs/GuaranteesTab';
import { FinanceTab } from './tabs/FinanceTab';
import { DocumentsTab } from './tabs/DocumentsTab';
import type { InstallmentContractFormProps } from './contractFormTypes';

export const InstallmentContractForm = ({
  formData,
  set,
  setField,
  activeBranches,
  removeAccessory,
  accessoryTotal,
  giftTotal,
  giftVat,
  nonGiftTotal,
  paidOnBehalf,
  totalWithGift,
  updatePaymentItem,
  paymentItems,
  guarantors,
  selectedG,
  updateGuarantor,
  addGuarantor,
  removeGuarantor,
  setSelectedG,
  collaterals,
  selectedC,
  updateCollateral,
  addCollateral,
  removeCollateral,
  setSelectedC,
  setModal,
  openAccessoryLookup,
  freebieCatalog,
  grandTotal,
  onNewCustomerClick,
  customerLookupData,
  bookingLookupData,
  creditLookupData,
  collectionZoneLookupData,
  collectorLookupData,
  inspectorLookupData,
  salespersonCodeNameLookupData,
  salesActivityLookupData,
}: InstallmentContractFormProps) => {
  return (
    <div className="space-y-0">
      <CustomerTab
        formData={formData}
        set={set}
        activeBranches={activeBranches}
        setModal={setModal}
        onNewCustomerClick={onNewCustomerClick}
        customerLookupData={customerLookupData}
        bookingLookupData={bookingLookupData}
        creditLookupData={creditLookupData}
      />
      <AccessoriesTab
        formData={formData}
        setField={setField}
        removeAccessory={removeAccessory}
        accessoryTotal={accessoryTotal}
        giftTotal={giftTotal}
        giftVat={giftVat}
        nonGiftTotal={nonGiftTotal}
        paidOnBehalf={paidOnBehalf}
        totalWithGift={totalWithGift}
        setModal={setModal}
        openAccessoryLookup={openAccessoryLookup}
        freebieCatalog={freebieCatalog}
      />
      <ConditionsTab
        formData={formData}
        set={set}
        grandTotal={grandTotal}
        accessoryTotal={accessoryTotal}
        collectionZoneLookupData={collectionZoneLookupData}
        collectorLookupData={collectorLookupData}
        inspectorLookupData={inspectorLookupData}
        salespersonLookupData={salespersonCodeNameLookupData}
        salesActivityLookupData={salesActivityLookupData}
      />
      <VehicleTab formData={formData} set={set} accessoryTotal={accessoryTotal} setModal={setModal} />
      <GuaranteesTab
        guarantors={guarantors}
        selectedG={selectedG}
        updateGuarantor={updateGuarantor}
        addGuarantor={addGuarantor}
        removeGuarantor={removeGuarantor}
        setSelectedG={setSelectedG}
        collaterals={collaterals}
        selectedC={selectedC}
        updateCollateral={updateCollateral}
        addCollateral={addCollateral}
        removeCollateral={removeCollateral}
        setSelectedC={setSelectedC}
        setModal={setModal}
      />
      <FinanceTab
        formData={formData}
        set={set}
        paymentItems={paymentItems}
        updatePaymentItem={updatePaymentItem}
      />
      <DocumentsTab />
    </div>
  );
};
