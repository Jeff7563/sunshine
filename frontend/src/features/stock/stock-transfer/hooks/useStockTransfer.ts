import { useState, useCallback } from 'react';
import type { StockTransferItem, StockTransferFormData, TransferVehicleFormData, TransferVehicleItem } from '../types';

let nextVehicleId = 1;

export const mockAvailableVehicles: TransferVehicleItem[] = [
  {
    id: 101,
    chassis_no: 'CH-240001',
    engine_no: 'EN-240001',
    brand: 'Honda',
    model: 'Wave 125i',
    color: 'Black',
    cc: 125,
    type: 'Automatic',
  },
  {
    id: 102,
    chassis_no: 'CH-240002',
    engine_no: 'EN-240002',
    brand: 'Yamaha',
    model: 'Fazzio',
    color: 'White',
    cc: 125,
    type: 'Automatic',
  },
  {
    id: 103,
    chassis_no: 'CH-240003',
    engine_no: 'EN-240003',
    brand: 'Suzuki',
    model: 'Smash Fi',
    color: 'Blue',
    cc: 113,
    type: 'Manual',
  },
];

export const useStockTransfer = () => {
  const [items, setItems] = useState<StockTransferItem[]>([]);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockTransferFormData, vehicleList: TransferVehicleFormData[]) => {
    const vehicles: TransferVehicleItem[] = vehicleList.map((v) => ({ ...v, id: nextVehicleId++ }));
    const newItem: StockTransferItem = {
      ...data, id: Math.max(...items.map((i) => i.id), 0) + 1,
      from_branch_name: '', from_warehouse_name: '',
      to_branch_name: '', to_warehouse_name: '',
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
