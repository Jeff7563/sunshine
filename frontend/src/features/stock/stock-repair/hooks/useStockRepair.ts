import { useState, useCallback } from 'react';
import type { StockRepairItem, StockRepairFormData, RepairLineFormData, RepairLineItem } from '../types';

let nextLineId = 1;

export const useStockRepair = () => {
  const [items, setItems] = useState<StockRepairItem[]>([]);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockRepairFormData, lines: RepairLineFormData[]) => {
    const repair_items: RepairLineItem[] = lines.map((l) => ({
      id: nextLineId++, description: l.description, quantity: l.quantity,
      unit_price: l.unit_price, total: l.quantity * l.unit_price,
    }));
    const total_cost = repair_items.reduce((s, l) => s + l.total, 0);
    const newItem: StockRepairItem = {
      ...data, id: Math.max(...items.map((i) => i.id), 0) + 1,
      repair_items, total_cost,
    };
    setItems((prev) => [...prev, newItem]);
  }, [items]);

  const updateItem = useCallback((id: number, data: StockRepairFormData, lines: RepairLineFormData[]) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      const repair_items: RepairLineItem[] = lines.map((l, idx) => ({
        id: item.repair_items[idx]?.id ?? nextLineId++,
        description: l.description, quantity: l.quantity,
        unit_price: l.unit_price, total: l.quantity * l.unit_price,
      }));
      const total_cost = repair_items.reduce((s, l) => s + l.total, 0);
      return { ...item, ...data, repair_items, total_cost };
    }));
  }, []);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { items, loading, addItem, updateItem, deleteItem };
};
