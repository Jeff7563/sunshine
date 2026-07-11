import { SectionTitle } from '@/components/data-display/Typography';
import { CustomerTab } from './tabs/CustomerTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { PricingTab } from './tabs/PricingTab';
import { ActivitiesTab } from './tabs/ActivitiesTab';
import { PaymentTab } from './tabs/PaymentTab';

export const SalesFinanceForm = ({
  formData, setField, setModalOpen,
  newAcc, setNewAcc, addAccessory, removeAccessory,
  activeBranches, hasCustomer, navigate, onNewCustomerClick,
}: any) => {
  const tabProps = {
    formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory,
    activeBranches, hasCustomer, navigate, onNewCustomerClick,
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <SectionTitle className="px-1">ข้อมูลผู้เช่าซื้อ</SectionTitle>
        <CustomerTab {...tabProps} />
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">ของแถมและอุปกรณ์</SectionTitle>
        <AccessoriesTab {...tabProps} />
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">เงื่อนไขการจัดไฟแนนซ์</SectionTitle>
        <PricingTab {...tabProps} />
      </section>

      <section className="space-y-4">
        <SectionTitle className="px-1">กิจกรรมการขาย</SectionTitle>
        <ActivitiesTab {...tabProps} />
      </section>

      <section className="space-y-4">
        <PaymentTab {...tabProps} />
      </section>
    </div>
  );
};
