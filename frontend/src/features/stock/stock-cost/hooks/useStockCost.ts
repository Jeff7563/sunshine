import { useState, useCallback } from 'react';
import { useLocalStorage } from '../../../../hooks/useLocalStorage';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockCostItem, StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';

let nextVehicleId = 100;

const MOCK_COST_ITEMS: StockCostItem[] = [
  {
    id: 1,
    cost_code: 'CST-2026-0001',
    receive_ref_no: 'RCV-2026-0001',
    record_date: '2026-04-01',
    branch_id: 1,
    branch_name: 'สาขาเชียงใหม่',
    supplier_id: 'CR-001',
    creditor_name: 'บริษัท ฮอนด้า ออโตโมบิล (ประเทศไทย) จำกัด',
    receiver_id: 'EMP-001',
    payment_type: 2,
    credit_days: 30,
    tax_invoice_no: 'TAX-2026-00001',
    tax_invoice_date: '2026-04-01',
    tax_received_date: '2026-04-02',
    delivery_no: 'DLV-0001',
    delivery_date: '2026-04-01',
    due_date: '2026-05-01',
    vehicles: [
      {
        id: 1, chassis_no: 'MRHGB2120NY000001', engine_no: 'GB210E0000001',
        brand: 'Honda', model: 'PCX160', variant: 'Standard', product_type: 'สกู๊ตเตอร์',
        color: 'ขาว Pearl', cc: 160, quantity: 1, cost_price: 62000, sell_price_vat: 78000,
      }
    ],
    amount_before_tax: 127000,
    vat_rate: 7,
    vat_amount: 8890,
    total_amount_inc_tax: 135890,
    status: 'recorded',
    note: 'รายการทดสอบ',
    created_by: 'system',
    created_date: '2026-04-01T10:30:00Z',
  }
];

import { useVehicleMaster } from '../../hooks/useVehicleMaster';

export const useStockCost = () => {
  const { account } = useAuth()!;
  const [items, setItems] = useLocalStorage<StockCostItem[]>('stock-costs-v2', MOCK_COST_ITEMS);
  const [loading] = useState(false);
  const { updateCost } = useVehicleMaster();

  const addItem = useCallback((data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    const vehicles: CostVehicleItem[] = vehicleList.map((v) => ({ ...v, id: Date.now() + nextVehicleId++ }));
    const amountBeforeTax = vehicles.reduce((s, v) => s + v.cost_price * v.quantity, 0);
    const vatAmount = Math.round(amountBeforeTax * (data.vat_rate / 100) * 100) / 100;

    // 🔗 Sync with Master Vehicle
    vehicles.forEach(v => {
      const itemVat = Math.round(v.cost_price * (data.vat_rate / 100) * 100) / 100;
      updateCost(v.chassis_no, {
        cost_price: v.cost_price,
        vat_amount: itemVat,
        total_cost: v.cost_price + itemVat
      });
    });

    const newItem: StockCostItem = {
      ...data,
      id: Math.max(...items.map((i) => i.id), 0) + 1,
      branch_name: '',
      vehicles,
      amount_before_tax: amountBeforeTax,
      vat_amount: vatAmount,
      total_amount_inc_tax: amountBeforeTax + vatAmount,
      created_by: account?.acc_user || 'system',
      created_date: new Date().toISOString(),
    };
    setItems((prev) => [...prev, newItem]);
  }, [items, account, setItems, updateCost]);

  const updateItem = useCallback((id: number, data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      const vehicles: CostVehicleItem[] = vehicleList.map((v, idx) => ({ ...v, id: item.vehicles[idx]?.id ?? (Date.now() + nextVehicleId++) }));
      const amountBeforeTax = vehicles.reduce((s, v) => s + v.cost_price * v.quantity, 0);
      const vatAmount = Math.round(amountBeforeTax * (data.vat_rate / 100) * 100) / 100;

      // 🔗 Sync with Master Vehicle
      vehicles.forEach(v => {
        const itemVat = Math.round(v.cost_price * (data.vat_rate / 100) * 100) / 100;
        updateCost(v.chassis_no, {
          cost_price: v.cost_price,
          vat_amount: itemVat,
          total_cost: v.cost_price + itemVat
        });
      });

      return { ...item, ...data, vehicles, amount_before_tax: amountBeforeTax, vat_amount: vatAmount, total_amount_inc_tax: amountBeforeTax + vatAmount };
    }));
  }, [setItems, updateCost]);

  const requestCancel = useCallback((id: number, reason: string) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      return { 
        ...item, 
        status: 'cancelled', 
        cancel_reason: reason, 
        cancelled_by: account?.acc_user || 'system',
        cancelled_date: new Date().toISOString()
      };
    }));
  }, [setItems, account]);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, [setItems]);

  return { items, loading, addItem, updateItem, deleteItem, requestCancel };
};
