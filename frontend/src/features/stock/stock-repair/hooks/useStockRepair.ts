import { useState, useCallback } from 'react';
import type { StockRepairItem, StockRepairFormData, RepairLineFormData, RepairLineItem } from '../types';

const mockData: StockRepairItem[] = [
  {
    id: 1, repair_code: 'RPR-260400001', chassis_no: 'MLHJA1017M5100001', engine_no: 'JA10E-2200001',
    brand: 'HONDA', model: 'Wave 110i', color: 'R-W',
    employee_code: 'EMP001', mechanic_code: 'MECH01', repair_date: '2026-04-10',
    repair_items: [
      { id: 1, description: 'เปลี่ยนผ้าเบรก', quantity: 1, unit_price: 350, total: 350 },
      { id: 2, description: 'น้ำมันเครื่อง', quantity: 1, unit_price: 200, total: 200 },
    ],
    total_cost: 550, status: 'completed',
  },
  {
    id: 2, repair_code: 'RPR-260400002', chassis_no: 'MH3SG31B0MJ200002', engine_no: 'E3R5E-0300002',
    brand: 'YAMAHA', model: 'Fino 125', color: 'B',
    employee_code: 'EMP002', mechanic_code: 'MECH01', repair_date: '2026-04-12',
    repair_items: [
      { id: 3, description: 'ติดสติ๊กเกอร์ลายใหม่', quantity: 1, unit_price: 1200, total: 1200 },
    ],
    total_cost: 1200, status: 'in_progress',
  },
  {
    id: 3, repair_code: 'RPR-260400003', chassis_no: 'MLHKF1910M5300003', engine_no: 'KF19E-4400003',
    brand: 'HONDA', model: 'Click 150i', color: 'W-B',
    employee_code: 'EMP001', mechanic_code: 'MECH02', repair_date: '2026-04-14',
    repair_items: [
      { id: 4, description: 'เปลี่ยนไฟหน้า LED', quantity: 1, unit_price: 800, total: 800 },
    ],
    total_cost: 800, status: 'pending',
  },
];

let nextLineId = 100;

export const useStockRepair = () => {
  const [items, setItems] = useState<StockRepairItem[]>(mockData);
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
