import { useState, useCallback } from 'react';
import type { StockCostItem, StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';

const mockData: StockCostItem[] = [
  {
    id: 1, cost_code: 'CST-260400001', receive_code: 'DIRC-260400001',
    cost_date: '2026-04-10', branch_id: 1, branch_name: 'สาขา 1 (สำนักงานใหญ่)',
    creditor_code: 'HONDA', creditor_name: 'บริษัท เอ.พี.ฮอนด้า จำกัด',
    payment_type: 'credit', credit_days: 30,
    tax_invoice_no: 'IV-2604-0001', tax_invoice_date: '2026-04-10', tax_receive_date: '2026-04-11',
    vehicles: [
      { id: 101, chassis_no: 'MLHJA1017M5100001', engine_no: 'JA10E-1100001', brand: 'HONDA', model: 'Wave 110i', color: 'แดง', cc: 110, quantity: 1, cost_price: 35000, sell_price_vat: 44900 },
      { id: 102, chassis_no: 'MLHJA1017M5100002', engine_no: 'JA10E-1100002', brand: 'HONDA', model: 'Wave 110i', color: 'น้ำเงิน', cc: 110, quantity: 1, cost_price: 35000, sell_price_vat: 44900 },
    ],
    goods_value: 70000, vat_rate: 7, vat_amount: 4900, net_total: 74900,
    status: 'recorded',
  },
  {
    id: 2, cost_code: 'CST-260400002', receive_code: 'DIRC-260400002',
    cost_date: '2026-04-12', branch_id: 1, branch_name: 'สาขา 1 (สำนักงานใหญ่)',
    creditor_code: 'YAMAHA', creditor_name: 'บริษัท ไทยยามาฮ่ามอเตอร์ จำกัด',
    payment_type: 'cash', credit_days: 0,
    tax_invoice_no: 'YM-2604-0055', tax_invoice_date: '2026-04-12', tax_receive_date: '2026-04-12',
    vehicles: [
      { id: 103, chassis_no: 'MH3SG31B0MJ200001', engine_no: 'E3R5E-0200001', brand: 'YAMAHA', model: 'Fino 125', color: 'ขาว', cc: 125, quantity: 1, cost_price: 40000, sell_price_vat: 49900 },
    ],
    goods_value: 40000, vat_rate: 7, vat_amount: 2800, net_total: 42800,
    status: 'recorded',
  },
  {
    id: 3, cost_code: 'CST-260400003', receive_code: 'DIRC-260400003',
    cost_date: '2026-04-15', branch_id: 2, branch_name: 'สาขา 2',
    creditor_code: 'HONDA', creditor_name: 'บริษัท เอ.พี.ฮอนด้า จำกัด',
    payment_type: 'credit', credit_days: 45,
    tax_invoice_no: '', tax_invoice_date: '', tax_receive_date: '',
    vehicles: [
      { id: 104, chassis_no: 'MLHKF1910M5300001', engine_no: 'KF19E-1300001', brand: 'HONDA', model: 'Click 150i', color: 'ดำ', cc: 150, quantity: 1, cost_price: 52000, sell_price_vat: 62900 },
    ],
    goods_value: 52000, vat_rate: 7, vat_amount: 3640, net_total: 55640,
    status: 'pending', note: 'รอใบกำกับภาษี',
  },
];

let nextVehicleId = 200;

export const useStockCost = () => {
  const [items, setItems] = useState<StockCostItem[]>(mockData);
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
