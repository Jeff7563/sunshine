import { useState } from 'react';
import type { StockInquiryItem } from '../types';

const mockData: StockInquiryItem[] = [
  { id: 1, item_code: 'STK-001', vehicle_name: 'Honda Wave 110i', chassis_no: 'MLHJA1017M5100001', engine_no: 'JA10E-1100001', color: 'แดง', warehouse_name: 'คลังหลัก สาขา 1', branch_name: 'สาขา 1', cost_price: 38500, sell_price: 45900, status: 'in_stock' },
  { id: 2, item_code: 'STK-002', vehicle_name: 'Yamaha Fino 125', chassis_no: 'MH3SG31B0MJ200002', engine_no: 'E3R5E-0200002', color: 'น้ำเงิน', warehouse_name: 'คลังหลัก สาขา 1', branch_name: 'สาขา 1', cost_price: 42000, sell_price: 49900, status: 'in_stock' },
  { id: 3, item_code: 'STK-003', vehicle_name: 'Honda Click 150i', chassis_no: 'MLHKF1910M5300003', engine_no: 'KF19E-1300003', color: 'ดำ', warehouse_name: 'คลังสาขา 2', branch_name: 'สาขา 2', cost_price: 55000, sell_price: 64900, status: 'reserved' },
  { id: 4, item_code: 'STK-004', vehicle_name: 'Yamaha NMAX 155', chassis_no: 'MH3SG62J0NJ400004', engine_no: 'G3M5E-0400004', color: 'ขาว', warehouse_name: 'คลังหลัก สาขา 1', branch_name: 'สาขา 1', cost_price: 78000, sell_price: 89900, status: 'sold' },
  { id: 5, item_code: 'STK-005', vehicle_name: 'Honda PCX 160', chassis_no: 'MLHKF4510P5500005', engine_no: 'KF45E-0500005', color: 'เทา', warehouse_name: 'คลังสาขา 2', branch_name: 'สาขา 2', cost_price: 82000, sell_price: 94900, status: 'in_stock' },
  { id: 6, item_code: 'STK-006', vehicle_name: 'Honda Wave 125i', chassis_no: 'MLHJA2516N6600006', engine_no: 'JA25E-0600006', color: 'ดำ-แดง', warehouse_name: 'คลังหลัก สาขา 1', branch_name: 'สาขา 1', cost_price: 44000, sell_price: 52900, status: 'transferred' },
];

export const useStockInquiry = () => {
  const [items] = useState<StockInquiryItem[]>(mockData);
  const [loading] = useState(false);

  return { items, loading };
};
