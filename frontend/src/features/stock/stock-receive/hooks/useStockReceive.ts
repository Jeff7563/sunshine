import { useState, useCallback } from 'react';
import { useLocalStorage } from '../../../../hooks/useLocalStorage';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

let nextVehicleId = 10;

const MOCK_DATA: StockReceiveItem[] = [
  {
    id: 1,
    receive_id: 'RCV-2026-0001',
    receive_date: '2026-04-15',
    delivery_date: '2026-04-14',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 1,
    warehouse_name: 'คลังหลัก',
    supplier_id: 'CRD-001',
    creditor_name: 'บริษัท ดาวสว่าง จำกัด',
    delivery_no: 'DEL-001',
    condition: 'รถใหม่',
    status: 'received',
    created_by: 'system',
    created_date: '2026-04-15T08:00:00Z',
    remark: '',
    vehicles: [
      {
        id: 1,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        license_plate: '',
        brand: 'Honda',
        model_desc: 'CB150R',
        sub_model: '',
        color: 'สีดำ',
        type_code: '',
        engine_size: 150,
        manufacture_year: 2024,
        mileage: 0,
        location: 'ชั้น 1 ตรง A',
        sale_price_vat: 0,
      }
    ],
  },
  {
    id: 2,
    receive_id: 'RCV-2026-0002',
    receive_date: '2026-05-01',
    delivery_date: '2026-04-30',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 2,
    warehouse_name: 'คลังรถใหม่',
    supplier_id: 'CRD-002',
    creditor_name: 'บริษัท เอ.พี. ฮอนด้า จำกัด',
    delivery_no: 'DEL-888',
    condition: 'รถใหม่',
    status: 'received',
    created_by: 'admin',
    created_date: '2026-05-01T09:00:00Z',
    remark: 'รถทดสอบข้อมูลครบ',
    vehicles: [
      {
        id: 2,
        chassis_no: 'TE594ST5401',
        engine_no: 'AS6510ASTA',
        license_plate: '1กข-1234',
        brand: 'Yamaha',
        model_desc: 'XMAX 300',
        sub_model: 'Standard',
        color: 'สีน้ำเงิน-เทา',
        type_code: 'Scooter',
        engine_size: 300,
        manufacture_year: 2025,
        mileage: 125,
        location: 'โซน B2',
        sale_price_vat: 179000,
        contract_no: 'CON-2026-0099',
        sale_date: '2026-05-07',
        sale_type: 'H',
        vehicle_registration: 'เชียงใหม่ 1กข-1234',
        key_no: 'KEY-X99',
        product_group: 'รถครอบครัว',
        grade_in: 'A+',
        grade_out: 'A',
        receiver_code: 'EMP001',
        transfer_no: 'TRF-001',
        transfer_date: '2026-05-02',
        ref_no: 'REF-999'
      }
    ],
  },
];

import { useVehicleMaster } from '../../hooks/useVehicleMaster';

export const useStockReceive = () => {
  const { account } = useAuth()!;
  const [items, setItems] = useLocalStorage<StockReceiveItem[]>('stock-receives-v2', MOCK_DATA);
  const [loading] = useState(false);
  const { upsertVehicle, updateStockStatus } = useVehicleMaster();

  const addItem = useCallback((data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    const now = new Date().toISOString();
    const vehicles: ReceiveVehicleItem[] = vehicleList.map((v) => ({
      ...v,
      id: nextVehicleId++,
      created_by: account?.acc_user || 'system',
      created_date: now,
    }));

    // 🔗 Sync with Master Vehicle
    vehicles.forEach(v => {
      upsertVehicle({
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand_name: v.brand,
        model_name: v.model_desc,
        sub_model: v.sub_model,
        color_name: v.color,
        engine_size: v.engine_size,
        manufacture_year: v.manufacture_year,
        license_plate: v.license_plate,
        branch_id: data.branch_id,
        branch_name: '', // Will be filled by master hook or lookup
        warehouse_id: data.warehouse_id,
        warehouse_name: '',
        stock_status: data.status === 'received' ? 'พร้อมขาย' : 'In Stock',
        condition: data.condition === 'รถใหม่' ? 'ใหม่' : 'มือสอง',
        receive_id: data.receive_id,
        receive_date: data.receive_date,
        sale_price_vat: v.sale_price_vat,
        created_by: account?.acc_user || 'system',
      });
    });

    setItems((prev) => [
      ...prev,
      {
        ...data,
        id: Math.max(...prev.map((i) => i.id), 0) + 1,
        branch_name: '',
        warehouse_name: '',
        created_by: account?.acc_user || 'system',
        created_date: now,
        vehicles,
      },
    ]);
  }, [setItems, account, upsertVehicle]);

  const updateItem = useCallback((id: number, data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    const now = new Date().toISOString();
    const vehicles: ReceiveVehicleItem[] = vehicleList.map((v) => ({
      ...v,
      id: nextVehicleId++,
    }));

    // 🔗 Sync with Master Vehicle
    vehicles.forEach(v => {
      upsertVehicle({
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand_name: v.brand,
        model_name: v.model_desc,
        sub_model: v.sub_model,
        color_name: v.color,
        engine_size: v.engine_size,
        manufacture_year: v.manufacture_year,
        license_plate: v.license_plate,
        branch_id: data.branch_id,
        warehouse_id: data.warehouse_id,
        stock_status: data.status === 'received' ? 'พร้อมขาย' : 'In Stock',
        receive_id: data.receive_id,
        receive_date: data.receive_date,
        sale_price_vat: v.sale_price_vat,
      });
    });

    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...data, vehicles }
          : item
      )
    );
  }, [setItems, upsertVehicle]);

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

  const updateInvoices = useCallback((receiveId: string, vehiclesWithInvoices: any[], batchHeader?: { invoice_no?: string; invoice_date?: string; invoice_issuer_name?: string }) => {
    setItems((prev) => prev.map((item) => {
      if (item.receive_id !== receiveId) return item;
      
      const updatedVehicles = item.vehicles.map((v) => {
        const update = vehiclesWithInvoices.find((uv) => uv.id === v.id);
        if (!update) return v;
        return {
          ...v,
          invoice_no: update.invoice_no,
          invoice_date: update.invoice_date,
          invoice_issuer_name: update.invoice_issuer_name,
          invoice_updated_by: account?.acc_user || 'system',
          invoice_updated_date: new Date().toISOString()
        };
      });

      return {
        ...item,
        invoice_no: batchHeader?.invoice_no || item.invoice_no,
        invoice_date: batchHeader?.invoice_date || item.invoice_date,
        invoice_issuer_name: batchHeader?.invoice_issuer_name || item.invoice_issuer_name,
        invoice_updated_by: account?.acc_user || 'system',
        invoice_updated_date: new Date().toISOString(),
        vehicles: updatedVehicles
      };
    }));
  }, [setItems, account]);

  const deleteItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, [setItems]);

  return { items, loading, addItem, updateItem, updateInvoices, deleteItem, requestCancel };
};
