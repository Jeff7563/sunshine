import { useState, useCallback } from 'react';
import type { StockCostItem, StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';

let nextVehicleId = 1;

export const useStockCost = () => {
  const [items, setItems] = useState<StockCostItem[]>([]);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    const vehicles: CostVehicleItem[] = vehicleList.map((v) => ({ ...v, id: nextVehicleId++ }));
    const goodsValue = vehicles.reduce((s, v) => s + v.cost_price * v.quantity, 0);
    const vatAmount = Math.round(goodsValue * (data.vat_rate / 100) * 100) / 100;
    const newItem: StockCostItem = {
      ...data, id: Math.max(...items.map((i) => i.id), 0) + 1,
      branch_name: '', warehouse_name: '', vehicles,
      goods_value: goodsValue, vat_amount: vatAmount, net_total: goodsValue + vatAmount,
    } as unknown as StockCostItem;
    setItems((prev) => [...prev, newItem]);
  }, [items]);

  const updateItem = useCallback((id: number, data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      const vehicles: CostVehicleItem[] = vehicleList.map((v, idx) => ({ ...v, id: item.vehicles[idx]?.id ?? nextVehicleId++ }));
      const goodsValue = vehicles.reduce((s, v) => s + v.cost_price * v.quantity, 0);
      const vatAmount = Math.round(goodsValue * (data.vat_rate / 100) * 100) / 100;
      return { ...item, ...data, vehicles, goods_value: goodsValue, vat_amount: vatAmount, net_total: goodsValue + vatAmount };
    }));
  }, []);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { items, loading, addItem, updateItem, deleteItem };
};
