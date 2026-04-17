import { useState, useCallback } from 'react';
import type { StockTransferItem, StockTransferFormData, TransferVehicleFormData, TransferVehicleItem } from '../types';

// Mock available vehicles in source warehouse (simulates stock inquiry data)
export const mockAvailableVehicles: TransferVehicleItem[] = [
  { id: 501, chassis_no: 'TYNO000007', engine_no: 'JA10E-1100007', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
  { id: 502, chassis_no: 'TYNO000008', engine_no: 'JA10E-1100008', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
  { id: 503, chassis_no: 'TYNO000009', engine_no: 'JA10E-1100009', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
  { id: 504, chassis_no: 'TYNO000010', engine_no: 'JA10E-1100010', brand: 'HONDA', model: 'NS110D', color: 'B-W', cc: 110, type: 'Automatic' },
  { id: 505, chassis_no: 'TYNO000011', engine_no: 'JA10E-1100011', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
  { id: 506, chassis_no: 'TYNO000012', engine_no: 'JA10E-1100012', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
  { id: 507, chassis_no: 'MH3SG31B001', engine_no: 'E3R5E-0200001', brand: 'YAMAHA', model: 'Fino 125', color: 'W', cc: 125, type: 'Automatic' },
  { id: 508, chassis_no: 'MH3SG31B002', engine_no: 'E3R5E-0200002', brand: 'YAMAHA', model: 'Fino 125', color: 'B', cc: 125, type: 'Automatic' },
];

const mockData: StockTransferItem[] = [
  {
    id: 1, transfer_code: '01TS-260400001', transfer_date: '2026-04-10',
    from_branch_id: 1, from_branch_name: 'สาขา 1 (สำนักงานใหญ่)',
    from_warehouse_id: 1, from_warehouse_name: 'SNC01 คลังกลางสำนักงานใหญ่',
    to_branch_id: 2, to_branch_name: 'สาขา 2',
    to_warehouse_id: 3, to_warehouse_name: 'SNC02 คลังสาขา 2',
    approver: 'SENIOR COM',
    vehicles: [
      { id: 501, chassis_no: 'TYNO000007', engine_no: 'JA10E-1100007', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
      { id: 502, chassis_no: 'TYNO000008', engine_no: 'JA10E-1100008', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
      { id: 503, chassis_no: 'TYNO000009', engine_no: 'JA10E-1100009', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
    ],
    status: 'completed',
  },
  {
    id: 2, transfer_code: '01TS-260400002', transfer_date: '2026-04-14',
    from_branch_id: 2, from_branch_name: 'สาขา 2',
    from_warehouse_id: 3, from_warehouse_name: 'SNC02 คลังสาขา 2',
    to_branch_id: 1, to_branch_name: 'สาขา 1 (สำนักงานใหญ่)',
    to_warehouse_id: 1, to_warehouse_name: 'SNC01 คลังกลางสำนักงานใหญ่',
    approver: 'SENIOR COM',
    vehicles: [
      { id: 507, chassis_no: 'MH3SG31B001', engine_no: 'E3R5E-0200001', brand: 'YAMAHA', model: 'Fino 125', color: 'W', cc: 125, type: 'Automatic' },
    ],
    status: 'pending',
  },
];

let nextVehicleId = 600;

export const useStockTransfer = () => {
  const [items, setItems] = useState<StockTransferItem[]>(mockData);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockTransferFormData, vehicleList: TransferVehicleFormData[]) => {
    const vehicles: TransferVehicleItem[] = vehicleList.map((v) => ({ ...v, id: nextVehicleId++ }));
    const newItem: StockTransferItem = {
      ...data, id: Math.max(...items.map((i) => i.id), 0) + 1,
      from_branch_name: '', from_warehouse_name: '',
      to_branch_name: '', to_warehouse_name: '',
      vehicles,
    };
    setItems((prev) => [...prev, newItem]);
  }, [items]);

  const updateItem = useCallback((id: number, data: StockTransferFormData, vehicleList: TransferVehicleFormData[]) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      const vehicles: TransferVehicleItem[] = vehicleList.map((v, idx) => ({ ...v, id: item.vehicles[idx]?.id ?? nextVehicleId++ }));
      return { ...item, ...data, vehicles };
    }));
  }, []);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { items, loading, addItem, updateItem, deleteItem };
};
