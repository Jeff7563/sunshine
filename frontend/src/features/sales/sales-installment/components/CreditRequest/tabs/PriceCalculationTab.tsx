import { useState } from 'react';
import { ProductVehicleSection } from './price-calculation/ProductVehicleSection';
import { PricingSection } from './price-calculation/PricingSection';
import { PaymentSummarySection } from './price-calculation/PaymentSummarySection';
import { VehicleUserModal } from './price-calculation/VehicleUserModal';

export const PriceCalculationTab = ({ formState, setModalOpen, options, readOnly }: any) => {
  const { formData, setField, handleCalculate, setActiveTradeInIndex } = formState;
  const { roundOptions } = options;
  const [showUserModal, setShowUserModal] = useState(false);

  const setNum = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setField(key, e.target.value === '' ? 0 : Number(e.target.value));

  const sectionProps = {
    formData,
    setField,
    setModalOpen,
    setActiveTradeInIndex,
    setNum,
    readOnly,
    roundOptions,
    handleCalculate,
    showUserModal,
    setShowUserModal,
  };

  return (
    <fieldset
      disabled={readOnly}
      className={`animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <ProductVehicleSection {...sectionProps} />
        <PricingSection {...sectionProps} />
        <PaymentSummarySection {...sectionProps} />
      </div>
      {showUserModal && <VehicleUserModal {...sectionProps} />}
    </fieldset>
  );
};
