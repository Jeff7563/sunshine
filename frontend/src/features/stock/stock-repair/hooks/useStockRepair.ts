import { useState, useCallback } from 'react';
import { useLocalStorage } from '../../../../hooks/useLocalStorage';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockRepairItem, StockRepairFormData, RepairLineFormData, RepairLineItem } from '../types';

let nextLineId = 1;

export const useStockRepair = () => {
  const auth = useAuth();
  const account = auth?.account;
  const [items, setItems] = useLocalStorage<StockRepairItem[]>('stock-repairs', [
    {
      id: 1,
      job_no: 'JOB-240424-001',
      chassis_no: 'MRHGB2120NY000001',
      brand: 'Honda',
      model_desc: 'PCX160',
      sub_model: 'Standard',
      color: 'ขาว Pearl',
      license_plate: '1กข-1234',
      branch_id: 1,
      staff_id: 'ST001',
      mechanic_id: 'MC005',
      record_date: '2026-04-24',
      vat_rate: 7,
      current_status: 'A',
      created_by: 'system',
      created_date: '2026-04-24T08:00:00Z',
      repair_items: [
        { id: 101, item_name: 'เปลี่ยนน้ำมันเครื่อง', quantity: 1, unit_cost: 150, item_vat: 10.5, total_inc_vat: 160.5 },
        { id: 102, item_name: 'ไส้กรอกอากาศ', quantity: 1, unit_cost: 120, item_vat: 8.4, total_inc_vat: 128.4 }
      ]
    },
    {
      id: 2,
      job_no: 'JOB-240424-002',
      chassis_no: 'MRHGB2120NY000002',
      brand: 'Honda',
      model_desc: 'PCX160',
      sub_model: 'ABS',
      color: 'ดำ-แดง',
      license_plate: '2กค-5678',
      branch_id: 1,
      staff_id: 'ST002',
      mechanic_id: 'MC010',
      record_date: '2026-04-24',
      vat_rate: 7,
      current_status: 'B',
      created_by: 'system',
      created_date: '2026-04-24T08:30:00Z',
      repair_items: [
        { id: 201, item_name: 'ชุดโซ่-สเตอร์', quantity: 1, unit_cost: 850, item_vat: 59.5, total_inc_vat: 909.5 },
        { id: 202, item_name: 'โช้คหลัง YSS', quantity: 2, unit_cost: 1200, item_vat: 168, total_inc_vat: 2568 }
      ]
    }
  ]);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockRepairFormData, lines: RepairLineFormData[]) => {
    const vatRate = data.vat_rate || 0;
    const repair_items: RepairLineItem[] = lines.map((l) => {
      const subtotal = l.quantity * l.unit_cost;
      const item_vat = subtotal * (vatRate / 100);
      return {
        id: Date.now() + nextLineId++, 
        item_name: l.item_name, 
        quantity: l.quantity,
        unit_cost: l.unit_cost, 
        item_vat,
        total_inc_vat: subtotal + item_vat,
      };
    });
    
    const newItem: StockRepairItem = {
      ...data, 
      id: Math.max(...items.map((i) => i.id), 0) + 1,
      created_by: (account as Record<string, any>)?.username || (account as Record<string, any>)?.display_name || 'system',
      created_date: new Date().toISOString(),
      repair_items
    };
    setItems((prev) => [...prev, newItem]);
  }, [items, account, setItems]);

  const updateItem = useCallback((id: number, data: StockRepairFormData, lines: RepairLineFormData[]) => {
    const vatRate = data.vat_rate || 0;
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      const repair_items: RepairLineItem[] = lines.map((l, idx) => {
        const subtotal = l.quantity * l.unit_cost;
        const item_vat = subtotal * (vatRate / 100);
        return {
          id: item.repair_items[idx]?.id ?? (Date.now() + nextLineId++),
          item_name: l.item_name, 
          quantity: l.quantity,
          unit_cost: l.unit_cost, 
          item_vat,
          total_inc_vat: subtotal + item_vat,
        };
      });
      return { ...item, ...data, repair_items };
    }));
  }, [setItems]);

  const requestCancel = useCallback((id: number, reason: string) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      return { 
        ...item, 
        current_status: 'W', 
        cancel_reason: reason, 
        cancelled_by: (account as Record<string, any>)?.username || (account as Record<string, any>)?.display_name || 'system' 
      };
    }));
  }, [setItems, account]);

  const approveCancel = useCallback((id: number) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      return { ...item, current_status: 'C' }; // C = Canceled
    }));
  }, [setItems]);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, [setItems]);

  return { items, setItems, loading, addItem, updateItem, deleteItem, requestCancel, approveCancel };
};
