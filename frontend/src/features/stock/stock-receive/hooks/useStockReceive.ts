import { useState, useCallback } from 'react';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

let nextVehicleId = 10;

const MOCK_DATA: StockReceiveItem[] = [
  {
    id: 1,
    receive_code: 'RCV-2026-0001',
    receive_date: '2026-04-15',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 1,
    warehouse_name: 'คลังหลัก',
    creditor_code: 'CRD-001',
    creditor_name: 'บริษัท ดาวสว่าง จำกัด',
    delivery_no: 'DEL-001',
    receiver_code: 'EMP-101',
    vehicles: [
      {
        id: 1,
        product_type: 'motorcycle',
        brand: 'Honda',
        model: 'CB150R',
        color: 'สีดำ',
        production_year: 2024,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        storage_location_id: 1,
        location_name: 'ชั้น 1 ตรง A',
      },
      {
        id: 2,
        product_type: 'motorcycle',
        brand: 'Yamaha',
        model: 'YZF-R15',
        color: 'สีแดง',
        production_year: 2025,
        chassis_no: 'JF4SD54A234500002',
        engine_no: 'SD54E1234502',
        storage_location_id: 1,
        location_name: 'ชั้น 1 ตรง B',
      },
    ],
  },
  {
    id: 2,
    receive_code: 'RCV-2026-0002',
    receive_date: '2026-04-18',
    branch_id: 2,
    branch_name: 'สาขาเมืองกรุงเทพฯ',
    warehouse_id: 3,
    warehouse_name: 'คลังสาขา 2',
    creditor_code: 'CRD-002',
    creditor_name: 'บริษัท ไทยโมเตอร์ จำกัด',
    delivery_no: 'DEL-002',
    receiver_code: 'EMP-202',
    vehicles: [
      {
        id: 3,
        product_type: 'motorcycle',
        brand: 'Suzuki',
        model: 'GSX150',
        color: 'สีขาว',
        production_year: 2024,
        chassis_no: 'JF4SD54A234500003',
        engine_no: 'SD54E1234503',
        storage_location_id: 3,
        location_name: 'ชั้น 2 ตรง C',
      },
    ],
  },
  {
    id: 3,
    receive_code: 'RCV-2026-0003',
    receive_date: '2026-04-20',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 2,
    warehouse_name: 'คลังรอง',
    creditor_code: 'CRD-003',
    creditor_name: 'บริษัท เอเชีย เวลแมน จำกัด',
    delivery_no: 'DEL-003',
    receiver_code: 'EMP-103',
    vehicles: [
      {
        id: 4,
        product_type: 'motorcycle',
        brand: 'Kawasaki',
        model: 'Ninja250',
        color: 'สีเขียว',
        production_year: 2025,
        chassis_no: 'JF4SD54A234500004',
        engine_no: 'SD54E1234504',
        storage_location_id: 2,
        location_name: 'ชั้น 1 ตรง D',
      },
      {
        id: 5,
        product_type: 'motorcycle',
        brand: 'Honda',
        model: 'CB500F',
        color: 'สีดำ',
        production_year: 2024,
        chassis_no: 'JF4SD54A234500005',
        engine_no: 'SD54E1234505',
        storage_location_id: 2,
        location_name: 'ชั้น 1 ตรง E',
      },
    ],
  },
];

export const useStockReceive = () => {
  const [items, setItems] = useState<StockReceiveItem[]>(MOCK_DATA);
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
