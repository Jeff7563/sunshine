import { useState, useCallback } from 'react';
import type { StockTransferItem, StockTransferFormData, TransferVehicleFormData, TransferVehicleItem } from '../types';

let nextVehicleId = 1;

export const useStockTransfer = () => {
  const [items, setItems] = useState<StockTransferItem[]>([]);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockTransferFormData, vehicleList: TransferVehicleFormData[]) => {
    const vehicles: TransferVehicleItem[] = vehicleList.map((v) => ({ ...v, id: nextVehicleId++ }));
    const newItem: StockTransferItem = {
      ...data, id: Math.max(...items.map((i) => i.id), 0) + 1,
      transfer_code: data.transfer_no ?? '', from_branch_name: '', from_warehouse_name: '',
      to_branch_name: '', to_warehouse_name: '',
      created_by: '', created_date: '',
      status: 'completed',
      vehicles,
    };
    setItems((prev) => [...prev, newItem]);
  }, [items]);

  const updateItem = useCallback((id: number, data: StockTransferFormData, vehicleList: TransferVehicleFormData[]) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      const vehicles: TransferVehicleItem[] = vehicleList.map((v, idx) => ({ ...v, id: item.vehicles[idx]?.id ?? nextVehicleId++ }));
      return { ...item, ...data, vehicles };
    }));
  }, []);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { items, loading, addItem, updateItem, deleteItem };
};
