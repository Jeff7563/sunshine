import { useEffect } from 'react';
import { computeDueDate } from '../utils/costFormDefaults';
import type { StockCostFormData, CostVehicleItem } from '../types';

/** คำนวณยอดก่อนภาษี/VAT/รวม จาก vehicleList แล้ว sync กลับเข้า formData.due_date/ยอดต่างๆ อัตโนมัติ */
export function useCostTotals(
  vehicleList: CostVehicleItem[],
  formData: StockCostFormData,
  setFormData: React.Dispatch<React.SetStateAction<StockCostFormData>>,
) {
  const amountBeforeTaxValue = vehicleList.reduce((sum, v) => {
    if ((v as CostVehicleItem & { _isSelected?: boolean })._isSelected === false) return sum;
    return sum + (Number(v.cost_price || 0) * Number(v.quantity || 1));
  }, 0);
  const vatAmountValue = (amountBeforeTaxValue * (formData.vat_rate || 0)) / 100;
  const totalAmountIncTaxValue = amountBeforeTaxValue + vatAmountValue;
  const dueDate = computeDueDate(formData);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      amount_before_tax: amountBeforeTaxValue,
      vat_amount: vatAmountValue,
      total_amount_inc_tax: totalAmountIncTaxValue,
      due_date: dueDate || '',
    }));
  }, [amountBeforeTaxValue, vatAmountValue, totalAmountIncTaxValue, dueDate, setFormData]);

  return { amountBeforeTaxValue, vatAmountValue, totalAmountIncTaxValue, dueDate };
}
