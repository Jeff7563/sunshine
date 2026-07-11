import { SectionTitle } from '@/components/data-display/Typography';
import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { ConditionsTab } from './tabs/ConditionsTab';
import { VehicleTab } from './tabs/VehicleTab';
import { GuaranteesTab } from './tabs/GuaranteesTab';
import { FinanceTab } from './tabs/FinanceTab';
import { DocumentsTab } from './tabs/DocumentsTab';

export const InstallmentContractForm = ({
  formData, set, setField, activeBranches,
  removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  setModal, openAccessoryLookup, freebieCatalog, grandTotal,
  onNewCustomerClick,
}: any) => {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <SectionTitle className="px-1">ข้อมูลผู้เช่าซื้อ</SectionTitle>
        <CustomerTab
          formData={formData}
          set={set}
          activeBranches={activeBranches}
          setModal={setModal}
          onNewCustomerClick={onNewCustomerClick}
        />
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">ของแถมและอุปกรณ์</SectionTitle>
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
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">เงื่อนไขการเช่าซื้อ</SectionTitle>
        <ConditionsTab formData={formData} set={set} grandTotal={grandTotal} accessoryTotal={accessoryTotal} setModal={setModal} />
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">ข้อมูลรถ</SectionTitle>
        <VehicleTab formData={formData} set={set} accessoryTotal={accessoryTotal} setModal={setModal} />
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">ผู้ค้ำ/หลักทรัพย์</SectionTitle>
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
        />
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">ข้อมูลไฟแนนซ์</SectionTitle>
        <FinanceTab formData={formData} set={set} paymentItems={paymentItems} updatePaymentItem={updatePaymentItem} />
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">เอกสาร</SectionTitle>
        <DocumentsTab />
      </section>
    </div>
  );
};
