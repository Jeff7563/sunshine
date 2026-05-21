import { useState, useMemo } from 'react';
import type {
  SalesInstallmentContractFormData,
  SalesInstallmentContractItem,
} from '../type';
import { MOCK_SALES_CONTRACTS as UI_SALES_CONTRACTS } from '@/mocks/sales';

let nextId = 100;

const computeGrandTotal = (data: SalesInstallmentContractFormData): number => {
  const accTotal = (data.accessories || []).reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount),
    0,
  );
  return (data.vehicle_price || 0) - (data.vehicle_discount || 0) + accTotal;
};

export const useSalesInstallmentContract = () => {
  const [items, setItems] = useState<SalesInstallmentContractItem[]>(UI_SALES_CONTRACTS as any);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    const lower = searchTerm.toLowerCase();
    return items.filter((item) => {
      const matchSearch =
        item.contract_no?.toLowerCase().includes(lower) ||
        item.first_name?.toLowerCase().includes(lower) ||
        item.last_name?.toLowerCase().includes(lower) ||
        item.id_card_no?.toLowerCase().includes(lower) ||
        item.chassis_no?.toLowerCase().includes(lower);
      
      return matchSearch;
    });
  }, [items, searchTerm]);

  const addItem = (data: SalesInstallmentContractFormData) => {
    const grand_total = computeGrandTotal(data);
    setItems((prev) => [
      {
        ...data,
        id: nextId++,
        status: 'pending',
        grand_total,
      },
      ...prev,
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

  return { 
    items, 
    filteredItems, 
    searchTerm, 
    setSearchTerm, 
    addItem, 
    updateItem, 
    deleteItem, 
    completeItem 
  };
};