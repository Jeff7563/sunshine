import { useState, useCallback } from 'react';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

let nextVehicleId = 10;

const MOCK_DATA: StockReceiveItem[] = [
  {
    id: 1,
    receive_code: 'RCV-2026-0001',
    receive_date: '2026-04-15',
    delivery_date: '2026-04-14',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 1,
    warehouse_name: 'คลังหลัก',
    creditor_code: 'CRD-001',
    creditor_name: 'บริษัท ดาวสว่าง จำกัด',
    delivery_no: 'DEL-001',
    condition: 'รถใหม่',
    status: 'pending',
    remark: '',
    vehicles: [
      {
        id: 1,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        key_no: '',
        license_plate: '',
        brand: 'Honda',
        model: 'CB150R',
        sub_model: '',
        variant: '',
        color: 'สีดำ',
        type_code: '',
        cc: 150,
        year: 2024,
        product_type: 'รถใหม่',
        vehicle_condition: 'new',
        mileage: 0,
        reference_no: '',
        receiver_code: 'EMP-101',
        receive_location: '01',
        transfer_notice_no: '',
        transfer_notice_date: '',
        last_receive_date: '',
        tax_expire_date: '',
        storage_location: 'ชั้น 1 ตรง A',
        sell_price_vat: 0,
        source_from: 'พร้อมขาย',
        remark: '',
      },
      {
        id: 2,
        chassis_no: 'JF4SD54A234500002',
        engine_no: 'SD54E1234502',
        key_no: '',
        license_plate: '',
        brand: 'Yamaha',
        model: 'YZF-R15',
        sub_model: '',
        variant: '',
        color: 'สีแดง',
        type_code: '',
        cc: 150,
        year: 2025,
        product_type: 'รถใหม่',
        vehicle_condition: 'new',
        mileage: 0,
        reference_no: '',
        receiver_code: 'EMP-101',
        receive_location: '01',
        transfer_notice_no: '',
        transfer_notice_date: '',
        last_receive_date: '',
        tax_expire_date: '',
        storage_location: 'ชั้น 1 ตรง B',
        sell_price_vat: 0,
        source_from: 'พร้อมขาย',
        remark: '',
      },
    ],
  },
  {
    id: 2,
    receive_code: 'RCV-2026-0002',
    receive_date: '2026-04-18',
    delivery_date: '2026-04-17',
    branch_id: 2,
    branch_name: 'สาขาเมืองกรุงเทพฯ',
    warehouse_id: 3,
    warehouse_name: 'คลังสาขา 2',
    creditor_code: 'CRD-002',
    creditor_name: 'บริษัท ไทยโมเตอร์ จำกัด',
    delivery_no: 'DEL-002',
    condition: 'รถใหม่',
    status: 'pending',
    remark: '',
    vehicles: [
      {
        id: 3,
        chassis_no: 'JF4SD54A234500003',
        engine_no: 'SD54E1234503',
        key_no: '',
        license_plate: '',
        brand: 'Suzuki',
        model: 'GSX150',
        sub_model: '',
        variant: '',
        color: 'สีขาว',
        type_code: '',
        cc: 150,
        year: 2024,
        product_type: 'รถใหม่',
        vehicle_condition: 'new',
        mileage: 0,
        reference_no: '',
        receiver_code: 'EMP-202',
        receive_location: '01',
        transfer_notice_no: '',
        transfer_notice_date: '',
        last_receive_date: '',
        tax_expire_date: '',
        storage_location: 'ชั้น 2 ตรง C',
        sell_price_vat: 0,
        source_from: 'พร้อมขาย',
        remark: '',
      },
    ],
  },
  {
    id: 3,
    receive_code: 'RCV-2026-0003',
    receive_date: '2026-04-20',
    delivery_date: '2026-04-19',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 2,
    warehouse_name: 'คลังรอง',
    creditor_code: 'CRD-003',
    creditor_name: 'บริษัท เอเชีย เวลแมน จำกัด',
    delivery_no: 'DEL-003',
    condition: 'รถใหม่',
    status: 'pending',
    remark: '',
    vehicles: [
      {
        id: 4,
        chassis_no: 'JF4SD54A234500004',
        engine_no: 'SD54E1234504',
        key_no: '',
        license_plate: '',
        brand: 'Kawasaki',
        model: 'Ninja250',
        sub_model: '',
        variant: '',
        color: 'สีเขียว',
        type_code: '',
        cc: 250,
        year: 2025,
        product_type: 'รถใหม่',
        vehicle_condition: 'new',
        mileage: 0,
        reference_no: '',
        receiver_code: 'EMP-103',
        receive_location: '01',
        transfer_notice_no: '',
        transfer_notice_date: '',
        last_receive_date: '',
        tax_expire_date: '',
        storage_location: 'ชั้น 1 ตรง D',
        sell_price_vat: 0,
        source_from: 'พร้อมขาย',
        remark: '',
      },
      {
        id: 5,
        chassis_no: 'JF4SD54A234500005',
        engine_no: 'SD54E1234505',
        key_no: '',
        license_plate: '',
        brand: 'Honda',
        model: 'CB500F',
        sub_model: '',
        variant: '',
        color: 'สีดำ',
        type_code: '',
        cc: 500,
        year: 2024,
        product_type: 'รถใหม่',
        vehicle_condition: 'new',
        mileage: 0,
        reference_no: '',
        receiver_code: 'EMP-103',
        receive_location: '01',
        transfer_notice_no: '',
        transfer_notice_date: '',
        last_receive_date: '',
        tax_expire_date: '',
        storage_location: 'ชั้น 1 ตรง E',
        sell_price_vat: 0,
        source_from: 'พร้อมขาย',
        remark: '',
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
