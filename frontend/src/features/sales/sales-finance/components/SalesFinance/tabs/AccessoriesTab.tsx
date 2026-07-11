import { useMemo } from 'react';
import { SharedAccessoriesForm } from '../../../../components/SharedAccessoriesForm';

export const AccessoriesTab = ({
  formData, setField
}: any) => {
  const accessories = useMemo(() => formData.accessories || [], [formData.accessories]);

  const summary = useMemo(() => {
    const giftTotal = accessories
      .filter((acc: any) => acc.is_gift === 'Y')
      .reduce((sum: number, acc: any) => sum + (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0) - Number(acc.discount ?? 0)), 0);
    const giftVat = giftTotal * 0.07;
    const nonGiftTotal = accessories
      .filter((acc: any) => acc.is_gift !== 'Y')
      .reduce((sum: number, acc: any) => sum + (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0) - Number(acc.discount ?? 0)), 0);
    const paidOnBehalf = formData.paidOnBehalf !== undefined ? formData.paidOnBehalf : accessories
      .filter((acc: any) => acc.source === 'external')
      .reduce((sum: number, acc: any) => sum + (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0) - Number(acc.discount ?? 0)), 0);
    const accessoryTotal = accessories
      .reduce((sum: number, acc: any) => sum + (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0) - Number(acc.discount ?? 0)), 0);

    return {
      giftTotal,
      giftVat,
      nonGiftTotal,
      paidOnBehalf,
      accessoryTotal,
      grandTotal: accessoryTotal + giftVat,
    };
  }, [accessories, formData.paidOnBehalf]);

  const removeAccessory = (id: number) => {
    setField('accessories', accessories.filter((a: any) => a.id !== id));
  };

  return (
    <div className="pb-6 mb-6 border-b border-gray-200">
      <SharedAccessoriesForm
        accessories={accessories}
        setField={setField}
        removeAccessory={removeAccessory}
        accessoryTotal={summary.accessoryTotal}
        giftTotal={summary.giftTotal}
        giftVat={summary.giftVat}
        nonGiftTotal={summary.nonGiftTotal}
        paidOnBehalf={summary.paidOnBehalf}
        totalWithGift={summary.grandTotal}
        vehiclePrice={formData.vehiclePrice ?? formData.sale_price_vat ?? formData.netVehiclePrice ?? formData.vehicle_price ?? 0}
        isFinance={true}
        vehiclePriceWithAccessories={formData.vehiclePriceWithAccessories}
      />
    </div>
  );
};
