import { useCallback, useEffect, useState } from 'react';
import type { MasterVehicle, StockStatus } from '../types';
import { vehicleApi } from '../services/vehicleApi';

/**
 * 🛰️ useVehicleMaster
 * เดิมเก็บใน LocalStorage ปัจจุบันเปลี่ยนมาดึงข้อมูลผ่าน API (Hybrid Mocking)
 * ทำหน้าที่เป็นหัวใจหลักในการจัดการข้อมูลรถ (Single Source of Truth จาก Backend)
 */
export const useVehicleMaster = () => {
  const [vehicles, setVehicles] = useState<MasterVehicle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * 🔎 โหลดข้อมูลรถทั้งหมดจาก API
   */
  const fetchVehicles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await vehicleApi.getAll();
      setVehicles(data);
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลรถ');
      console.error('Fetch vehicles error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // โหลดข้อมูลเมื่อ Component เริ่มทำงาน
  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  /**
   * 🔎 ค้นหารถด้วยเลขตัวถัง
   */
  const findByChassis = useCallback((chassisNo: string) => {
    return vehicles.find(v => v.chassis_no === chassisNo);
  }, [vehicles]);

  /**
   * 🆙 Upsert (Update or Insert) ข้อมูลรถผ่าน API
   */
  const upsertVehicle = useCallback(async (vehicleData: Partial<MasterVehicle> & { chassis_no: string }) => {
    setIsLoading(true);
    try {
      const existing = vehicles.find(v => v.chassis_no === vehicleData.chassis_no);
      
      if (existing) {
        // กรณีมีรถอยู่แล้ว -> เรียก Update API
        const updated = await vehicleApi.update(existing.vehicle_id, vehicleData);
        setVehicles(prev => prev.map(v => v.vehicle_id === updated.vehicle_id ? updated : v));
      } else {
        // กรณีเป็นรถใหม่ (ในตัวอย่างนี้สมมติว่าใช้ Update API จัดการ หรือแยก API Create)
        // เพื่อให้โปรเจกต์รันต่อได้ เราจะทำการ Mock Update หรือ Insert ใน State ไปก่อน
        console.warn('Vehicle not found in master list. In production, this should call Create API.');
        const mockNew: MasterVehicle = {
            vehicle_id: `VEH-NEW-${Date.now()}`,
            ...vehicleData,
            brand_name: vehicleData.brand_name || '',
            model_name: vehicleData.model_name || '',
            color_name: vehicleData.color_name || '',
            engine_no: vehicleData.engine_no || '',
            engine_size: vehicleData.engine_size || 0,
            manufacture_year: vehicleData.manufacture_year || new Date().getFullYear(),
            branch_id: vehicleData.branch_id || 0,
            branch_name: vehicleData.branch_name || '',
            warehouse_id: vehicleData.warehouse_id || 0,
            warehouse_name: vehicleData.warehouse_name || '',
            stock_status: vehicleData.stock_status || 'พร้อมขาย',
            condition: vehicleData.condition || 'ใหม่',
            created_by: 'system',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as MasterVehicle;
        setVehicles(prev => [...prev, mockNew]);
      }
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถบันทึกข้อมูลรถได้');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [vehicles]);

  /**
   * 🏷️ อัปเดตสถานะสต็อก (เชื่อมต่อ API)
   */
  const updateStockStatus = useCallback(async (chassisNo: string, status: StockStatus, branchInfo?: { id: number, name: string }, warehouseInfo?: { id: number, name: string }) => {
    const existing = vehicles.find(v => v.chassis_no === chassisNo);
    if (!existing) return;

    try {
      const payload: Partial<MasterVehicle> = {
        stock_status: status,
        ...(branchInfo && { branch_id: branchInfo.id, branch_name: branchInfo.name }),
        ...(warehouseInfo && { warehouse_id: warehouseInfo.id, warehouse_name: warehouseInfo.name }),
      };
      
      await vehicleApi.update(existing.vehicle_id, payload);
      await fetchVehicles(); // Re-fetch เพื่อความแม่นยำ
    } catch (err: any) {
      setError('อัปเดตสถานะสต็อกไม่สำเร็จ');
      console.error(err);
    }
  }, [vehicles, fetchVehicles]);

  /**
   * 💰 อัปเดตราคาต้นทุน
   */
  const updateCost = useCallback(async (chassisNo: string, costData: { cost_price: number, vat_amount: number, total_cost: number }) => {
    const existing = vehicles.find(v => v.chassis_no === chassisNo);
    if (!existing) return;

    try {
      await vehicleApi.update(existing.vehicle_id, costData);
      await fetchVehicles();
    } catch (err: any) {
      setError('อัปเดตต้นทุนไม่สำเร็จ');
    }
  }, [vehicles, fetchVehicles]);

  /**
   * ❌ ลบข้อมูลรถ
   */
  const deleteVehicle = useCallback(async (chassisNo: string) => {
    // ในที่นี้สมมติว่า delete ผ่าน API ถ้ามี (ในตัวอย่างเดิมมีแค่ local)
    setVehicles(prev => prev.filter(v => v.chassis_no !== chassisNo));
  }, []);

  return {
    vehicles,
    isLoading,
    error,
    refresh: fetchVehicles,
    findByChassis,
    upsertVehicle,
    updateStockStatus,
    updateCost,
    deleteVehicle
  };
};
