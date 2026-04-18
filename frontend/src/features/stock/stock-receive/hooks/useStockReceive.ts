import { useState, useCallback } from 'react';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

const mockData: StockReceiveItem[] = [
  {
    id: 1, receive_code: 'DIRC-260400001', receive_date: '2026-04-10',
    branch_id: 1, branch_name: 'สาขา 1 (สำนักงานใหญ่)',
    creditor_code: 'HONDA', creditor_name: 'บริษัท เอ.พี.ฮอนด้า จำกัด',
    delivery_no: '140108001', delivery_date: '2026-04-08',
    warehouse_id: 1, warehouse_name: 'คลังหลัก สาขา 1',
    status: 'received', note: '',
    vehicles: [
      { id: 1, chassis_no: 'MLHJA1017M5100001', engine_no: 'JA10E-1100001', brand: 'HONDA', model: 'Wave 110i', color: 'แดง', cc: 110, year: 2026, product_type: 'รถใหม่', sell_price_vat: 45900 },
      { id: 2, chassis_no: 'MLHJA1017M5100002', engine_no: 'JA10E-1100002', brand: 'HONDA', model: 'Wave 110i', color: 'น้ำเงิน', cc: 110, year: 2026, product_type: 'รถใหม่', sell_price_vat: 45900 },
    ],
  },
  {
    id: 2, receive_code: 'DIRC-260400002', receive_date: '2026-04-12',
    branch_id: 1, branch_name: 'สาขา 1 (สำนักงานใหญ่)',
    creditor_code: 'YAMAHA', creditor_name: 'บริษัท ไทยยามาฮ่ามอเตอร์ จำกัด',
    delivery_no: '140208001', delivery_date: '2026-04-10',
    warehouse_id: 1, warehouse_name: 'คลังหลัก สาขา 1',
    status: 'received', note: '',
    vehicles: [
      { id: 3, chassis_no: 'MH3SG31B0MJ200001', engine_no: 'E3R5E-0200001', brand: 'YAMAHA', model: 'Fino 125', color: 'ขาว', cc: 125, year: 2026, product_type: 'รถใหม่', sell_price_vat: 49900 },
    ],
  },
  {
    id: 3, receive_code: 'DIRC-260400003', receive_date: '2026-04-15',
    branch_id: 2, branch_name: 'สาขา 2 รังสิต',
    creditor_code: 'HONDA', creditor_name: 'บริษัท เอ.พี.ฮอนด้า จำกัด',
    delivery_no: '140308001', delivery_date: '2026-04-14',
    warehouse_id: 3, warehouse_name: 'คลังสาขา 2',
    status: 'pending', note: '',
    vehicles: [
      { id: 4, chassis_no: 'MLHKF1910M5300001', engine_no: 'KF19E-1300001', brand: 'HONDA', model: 'Click 150i', color: 'ดำ', cc: 150, year: 2026, product_type: 'รถใหม่', sell_price_vat: 64900 },
      { id: 5, chassis_no: 'MLHKF1910M5300002', engine_no: 'KF19E-1300002', brand: 'HONDA', model: 'Click 150i', color: 'แดง', cc: 150, year: 2026, product_type: 'รถใหม่', sell_price_vat: 64900 },
      { id: 6, chassis_no: 'MLHKF4510P5500001', engine_no: 'KF45E-0500001', brand: 'HONDA', model: 'PCX 160', color: 'เทา', cc: 160, year: 2026, product_type: 'รถใหม่', sell_price_vat: 94900 },
    ],
  },
];

let nextVehicleId = 100;

export const useStockReceive = () => {
  const [items, setItems] = useState<StockReceiveItem[]>(mockData);
  const [loading] = useState(false);

  const addItem = useCallback((data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    const vehicles: ReceiveVehicleItem[] = vehicleList.map((v) => ({
      ...v,
      id: nextVehicleId++,
    }));
    setItems((prev) => [
      ...prev,
      {
        ...data,
        id: Math.max(...prev.map((i) => i.id), 0) + 1,
        branch_name: '',
        warehouse_name: '',
        vehicles,
      },
    ]);
  }, []);

  const updateItem = useCallback((id: number, data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    const vehicles: ReceiveVehicleItem[] = vehicleList.map((v) => ({
      ...v,
      id: nextVehicleId++,
    }));
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...data, vehicles }
          : item
      )
    );
  }, []);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { items, loading, addItem, updateItem, deleteItem };
};
