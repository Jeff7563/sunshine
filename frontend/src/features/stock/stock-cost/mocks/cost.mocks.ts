import type { StockCostItem } from '../types';

export const STOCK_COST_MOCK_DATA: StockCostItem[] = [
  {
    id: 1,
    cost_id: 'CST-2024-0001',
    cost_date: '2024-05-12',
    receive_id: 'RCV-2024-0001',
    supplier_id: 'SUP-001',
    creditor_name: 'บริษัท ฮอนด้า มอเตอร์ จำกัด',
    status: 'completed',
    total_cost: 45000,
    vehicles: [
      {
        id: 1,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        cost_before_vat: 42056.07,
        cost_vat: 2943.93,
        cost_total: 45000
      }
    ]
  }
];
