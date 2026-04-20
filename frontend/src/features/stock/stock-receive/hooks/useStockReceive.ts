import { useState, useCallback } from 'react';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

let nextVehicleId = 1;

export const useStockReceive = () => {
  const [items, setItems] = useState<StockReceiveItem[]>([]);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    const vehicles: ReceiveVehicleItem[] = vehicleList.map((v) => ({
      ...v,
      id: nextVehicleId++,
    }));
    setItems((prev) => [
      ...prev,
      {
        ...data,
        id: Math.max(...prev.map((i) => i.id), 0) + 1,
        branch_name: '',
        warehouse_name: '',
        vehicles,
      },
    ]);
  }, []);

  const updateItem = useCallback((id: number, data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    const vehicles: ReceiveVehicleItem[] = vehicleList.map((v) => ({
      ...v,
      id: nextVehicleId++,
    }));
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...data, vehicles }
          : item
      )
    );
  }, []);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { items, loading, addItem, updateItem, deleteItem };
};
