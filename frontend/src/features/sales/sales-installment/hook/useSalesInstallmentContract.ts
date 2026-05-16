import { useState } from 'react';
import type {
  SalesInstallmentContractFormData,
  SalesInstallmentContractItem,
  SalesAccessoryItem,
} from '../type';

let nextId = 1;

const computeGrandTotal = (data: SalesInstallmentContractFormData): number => {
  const accTotal = data.accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount),
    0,
  );
  return data.vehicle_price - data.vehicle_discount + accTotal;
};
import { MOCK_SALES_CONTRACTS } from '@/mocks';


export const useSalesInstallmentContract = () => {
  const [items, setItems] = useState<SalesInstallmentContractItem[]>(MOCK_SALES_CONTRACTS as any);

  const addItem = (data: SalesInstallmentContractFormData) => {
    const grand_total = computeGrandTotal(data);
    setItems((prev) => [
      ...prev,
      {
        ...data,
        id: nextId++,
        status: 'pending',
        grand_total,
      },
    ]);
  };

  const updateItem = (id: number, data: SalesInstallmentContractFormData) => {
    const grand_total = computeGrandTotal(data);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...data, grand_total } : item,
      ),
    );
  };

  const deleteItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const completeItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'completed' } : item,
      ),
    );
  };

  return { items, addItem, updateItem, deleteItem, completeItem };
};