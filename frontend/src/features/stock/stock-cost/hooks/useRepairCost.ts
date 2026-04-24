import { useState, useCallback } from 'react';
import type { RepairCostItem, RepairCostFormData, RepairPartItem } from '../repair-types';

const MOCK_REPAIR_ITEMS: RepairCostItem[] = [
  {
    id: 1,
    job_no: 'JOB-2026-0001',
    record_date: '2026-04-10',
    branch_id: 1,
    staff_id: 'EMP-001',
    mechanic_id: 'MCH-005',
    vat_rate: 7,
    chassis_no: 'MRHGB2120NY000001',
    brand: 'Honda',
    model: 'PCX160',
    sub_model: 'ABS',
    color: 'ขาว Pearl',
    license_plate: '1กข-1234 กทม.',
    items: [
      { id: 1, item_name: 'ชุดโซ่-สเตอร์', quantity: 1, unit_cost: 850, item_vat: 59.5, total_inc_vat: 909.5 },
      { id: 2, item_name: 'ค่าแรงเปลี่ยนโซ่', quantity: 1, unit_cost: 200, item_vat: 14, total_inc_vat: 214 },
    ],
    goods_value: 1050,
    vat_amount: 73.5,
    net_total: 1123.5,
    status: 'recorded',
    created_by: 'สมชาย รักดี',
    created_date: '2026-04-10T11:00:00Z',
  }
];

export const useRepairCost = () => {
  const [items, setItems] = useState<RepairCostItem[]>(MOCK_REPAIR_ITEMS);

  const addItem = useCallback((data: RepairCostFormData, partList: Omit<RepairPartItem, 'id'>[]) => {
    const partsWithId: RepairPartItem[] = partList.map((p, idx) => ({ ...p, id: idx + 1 }));
    const goodsValue = partsWithId.reduce((sum, item) => sum + (item.unit_cost * item.quantity), 0);
    const vatAmount = partsWithId.reduce((sum, item) => sum + item.item_vat, 0);
    
    const newItem: RepairCostItem = {
      ...data,
      id: items.length + 1,
      items: partsWithId,
      goods_value: goodsValue,
      vat_amount: vatAmount,
      net_total: goodsValue + vatAmount,
    };
    setItems(prev => [newItem, ...prev]);
  }, [items]);

  const updateItem = useCallback((id: number, data: RepairCostFormData, partList: Omit<RepairPartItem, 'id'>[]) => {
    setItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      const partsWithId: RepairPartItem[] = partList.map((p, idx) => ({ ...p, id: idx + 1 }));
      const goodsValue = partsWithId.reduce((sum, item) => sum + (item.unit_cost * item.quantity), 0);
      const vatAmount = partsWithId.reduce((sum, item) => sum + item.item_vat, 0);
      return { 
        ...item, 
        ...data, 
        items: partsWithId,
        goods_value: goodsValue,
        vat_amount: vatAmount,
        net_total: goodsValue + vatAmount
      };
    }));
  }, []);

  const deleteItem = useCallback((id: number) => {
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  return { items, addItem, updateItem, deleteItem };
};
