import { useState, useCallback } from 'react';
import { useStVehicleStockMovement } from '@/regionAPI/st/st_vehicle_stock_movement/hook';
import { usePdMasterVehicle } from '@/regionAPI/pd/pd_master_vehicle/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { Alert } from '@/utils/sweetalert';

export interface ReceiveItem {
  tempId: string;
  vehicle_id: number;
  chassis_number: string;
  engine_number: string;
  // Metadata for UI display
  display_name: string; 
}

export const useVehicleReceive = () => {
  const { receiveVehicles, loading: isSubmitting } = useStVehicleStockMovement();
  const { data: masterVehicles, loading: loadingMaster } = usePdMasterVehicle();
  const { data: warehouses } = useStWarehouses();

  const [warehouseId, setWarehouseId] = useState<number | "">("");
  const [items, setItems] = useState<ReceiveItem[]>([]);

  // เพิ่มรายการรถที่จะรับเข้า
  const addItem = (item: Omit<ReceiveItem, 'tempId'>) => {
    setItems(prev => [...prev, { ...item, tempId: Math.random().toString(36).substring(7) }]);
  };

  // ลบรายการ
  const removeItem = (tempId: string) => {
    setItems(prev => prev.filter(i => i.tempId !== tempId));
  };

  // บันทึกการรับเข้าทั้งหมด
  const submitReceive = async () => {
    if (!warehouseId) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกคลังสินค้าปลายทาง");
      return;
    }
    if (items.length === 0) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเพิ่มรายการรถอย่างน้อย 1 รายการ");
      return;
    }

    const payload = {
      warehouse_id: Number(warehouseId),
      items: items.map(i => ({
        vehicle_id: i.vehicle_id,
        chassis_number: i.chassis_number,
        engine_number: i.engine_number
      }))
    };

    const success = await receiveVehicles(payload);
    if (success) {
      Alert.success("รับรถเข้าสต็อกสำเร็จ", `บันทึกรายการรถจำนวน ${items.length} คัน เรียบร้อยแล้ว`);
      setItems([]);
      setWarehouseId("");
    }
  };

  return {
    warehouseId,
    setWarehouseId,
    items,
    addItem,
    removeItem,
    submitReceive,
    isSubmitting,
    masterData: {
      vehicles: masterVehicles,
      warehouses: warehouses.filter(w => w.is_active !== false)
    },
    loading: loadingMaster
  };
};
