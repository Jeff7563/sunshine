import { useState, useMemo } from 'react';
import { useStVehicleStockMovement } from '@/regionAPI/st/st_vehicle_stock_movement/hook';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { Alert } from '@/utils/sweetalert';

export const useVehicleTransfer = () => {
  const { transferVehicle, loading: isSubmitting } = useStVehicleStockMovement();
  const { data: stockBalances, loadData: refetchStock, loading: loadingStock } = useStVehicleStockBalance();
  const { data: warehouses } = useStWarehouses();

  const [sourceWarehouseId, setSourceWarehouseId] = useState<number | "">("");
  const [destinationWarehouseId, setDestinationWarehouseId] = useState<number | "">("");

  // กรองรายการรถที่มีอยู่ในคลังต้นทาง
  const availableVehicles = useMemo(() => {
    if (!sourceWarehouseId) return [];
    return stockBalances.filter(s => s.warehouse_id === sourceWarehouseId && s.quantity > 0);
  }, [stockBalances, sourceWarehouseId]);

  const executeTransfer = async (chassisNumber: string) => {
    if (!sourceWarehouseId || !destinationWarehouseId) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกคลังต้นทางและปลายทาง");
      return;
    }
    if (sourceWarehouseId === destinationWarehouseId) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "คลังต้นทางและปลายทางต้องไม่ใช่คลังเดียวกัน");
      return;
    }

    const payload = {
      source_warehouse_id: Number(sourceWarehouseId),
      destination_warehouse_id: Number(destinationWarehouseId),
      chassis_number: chassisNumber
    };

    const success = await transferVehicle(payload);
    if (success) {
      Alert.success("โอนย้ายสำเร็จ", `โอนรถเลขถัง ${chassisNumber} เรียบร้อยแล้ว`);
      refetchStock(); // อัปเดตยอดคงเหลือล่าสุด
    }
  };

  return {
    sourceWarehouseId,
    setSourceWarehouseId,
    destinationWarehouseId,
    setDestinationWarehouseId,
    availableVehicles,
    executeTransfer,
    isSubmitting,
    loading: loadingStock,
    warehouses: warehouses.filter(w => w.is_active !== false)
  };
};
