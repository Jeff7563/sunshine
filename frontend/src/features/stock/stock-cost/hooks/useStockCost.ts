import { useState, useCallback } from 'react';
import type { StockCostItem, StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';

let nextVehicleId = 10;

const MOCK_COST_ITEMS: StockCostItem[] = [
  {
    id: 1,
    cost_code: 'CST-2026-0001',
    receive_code: 'RCV-2026-0001',
    cost_date: '2026-04-01',
    branch_id: 1,
    branch_name: 'สาขาเชียงใหม่',
    creditor_code: 'CR-001',
    creditor_name: 'บริษัท ฮอนด้า ออโตโมบิล (ประเทศไทย) จำกัด',
    receiver_code: 'EMP-001',
    payment_type: 'credit',
    credit_days: 30,
    tax_invoice_no: 'TAX-2026-00001',
    tax_invoice_date: '2026-04-01',
    tax_receive_date: '2026-04-02',
    delivery_no: 'DLV-0001',
    delivery_date: '2026-04-01',
    due_date: '2026-05-01',
    vehicles: [
      {
        id: 1, chassis_no: 'MRHGB2120NY000001', engine_no: 'GB210E0000001',
        brand: 'Honda', model: 'PCX160', variant: 'Standard', product_type: 'สกู๊ตเตอร์',
        color: 'ขาว Pearl', cc: 160, quantity: 1, cost_price: 62000, sell_price_vat: 78000,
      },
      {
        id: 2, chassis_no: 'MRHGB2120NY000002', engine_no: 'GB210E0000002',
        brand: 'Honda', model: 'PCX160', variant: 'ABS', product_type: 'สกู๊ตเตอร์',
        color: 'ดำ Graphite', cc: 160, quantity: 1, cost_price: 65000, sell_price_vat: 82000,
      },
    ],
    goods_value: 127000,
    vat_rate: 7,
    vat_amount: 8890,
    net_total: 135890,
    status: 'recorded',
    note: 'รับสินค้าครั้งแรก ประจำไตรมาส Q1/2026',
    created_by: 'สมชาย รักดี',
    created_date: '2026-04-01T10:30:00Z',
  },
  {
    id: 2,
    cost_code: 'CST-2026-0002',
    receive_code: 'RCV-2026-0002',
    cost_date: '2026-04-10',
    branch_id: 2,
    branch_name: 'สาขากรุงเทพฯ',
    creditor_code: 'CR-002',
    creditor_name: 'บริษัท ยามาฮ่า มอเตอร์ เซลส์ แมนูแฟคเจอริ่ง จำกัด',
    receiver_code: 'EMP-002',
    payment_type: 'credit',
    credit_days: 45,
    tax_invoice_no: 'TAX-2026-00015',
    tax_invoice_date: '2026-04-10',
    tax_receive_date: '2026-04-11',
    delivery_no: 'DLV-0002',
    delivery_date: '2026-04-10',
    due_date: '2026-05-25',
    vehicles: [
      {
        id: 3, chassis_no: 'SMTYE4521N3000005', engine_no: 'E4521N3000005',
        brand: 'Yamaha', model: 'NMAX155', variant: 'Connected', product_type: 'สกู๊ตเตอร์',
        color: 'น้ำเงิน Ice Blue', cc: 155, quantity: 1, cost_price: 72000, sell_price_vat: 89900,
      },
    ],
    goods_value: 72000,
    vat_rate: 7,
    vat_amount: 5040,
    net_total: 77040,
    status: 'pending',
    note: '',
    created_by: 'สมหญิง จริงใจ',
    created_date: '2026-04-10T09:15:00Z',
  },
  {
    id: 3,
    cost_code: 'CST-2026-0003',
    receive_code: 'RCV-2026-0003',
    cost_date: '2026-04-15',
    branch_id: 1,
    branch_name: 'สาขาเชียงใหม่',
    creditor_code: 'CR-003',
    creditor_name: 'บริษัท สยามคูโบต้า คอร์ปอเรชั่น จำกัด',
    receiver_code: 'EMP-003',
    payment_type: 'cash',
    credit_days: 0,
    tax_invoice_no: 'TAX-2026-00030',
    tax_invoice_date: '2026-04-15',
    tax_receive_date: '2026-04-15',
    delivery_no: 'DLV-0003',
    delivery_date: '2026-04-15',
    due_date: '2026-04-15',
    vehicles: [
      {
        id: 4, chassis_no: 'SMTGB4311N3100010', engine_no: 'GB4311N3100010',
        brand: 'Suzuki', model: 'Burgman400', variant: 'Premium', product_type: 'บิ๊กสกู๊ตเตอร์',
        color: 'เทา Matte', cc: 400, quantity: 1, cost_price: 145000, sell_price_vat: 169000,
      },
    ],
    goods_value: 145000,
    vat_rate: 7,
    vat_amount: 10150,
    net_total: 155150,
    status: 'recorded',
    note: 'ชำระสดทันที',
    created_by: 'วิชัย มีชัย',
    created_date: '2026-04-15T14:45:00Z',
  },
];

export const useStockCost = () => {
  const [items, setItems] = useState<StockCostItem[]>(MOCK_COST_ITEMS);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockCostFormData, vehicleList: CostVehicleFormData[]) => {
    const vehicles: CostVehicleItem[] = vehicleList.map((v) => ({ ...v, id: nextVehicleId++ }));
    const goodsValue = vehicles.reduce((s, v) => s + v.cost_price * v.quantity, 0);
    const vatAmount = Math.round(goodsValue * (data.vat_rate / 100) * 100) / 100;
    const newItem: StockCostItem = {
      ...data,
      id: Math.max(...items.map((i) => i.id), 0) + 1,
      branch_name: '',
      vehicles,
      goods_value: goodsValue,
      vat_amount: vatAmount,
      net_total: goodsValue + vatAmount,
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
