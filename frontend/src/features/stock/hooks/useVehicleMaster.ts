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
  const upsertVehicle = useCallback(async (vehicleData: Partial<MasterVehicle> & { chassis_no: string, vehicle_id?: string }) => {
    setIsLoading(true);
    try {
      // 🔍 ค้นหาคันเดิม: หาจาก id ก่อน ถ้าไม่มีค่อยหาจากเลขตัวถัง
      const existing = vehicles.find(v => 
        (vehicleData.vehicle_id && v.vehicle_id === vehicleData.vehicle_id) || 
        v.chassis_no === vehicleData.chassis_no
      );

      let updated;
      if (existing) {
        updated = await vehicleApi.update(existing.vehicle_id, vehicleData);
      } else {
        // กรณีสร้างใหม่จริงๆ
        const newId = vehicleData.vehicle_id || `VEH-NEW-${Date.now()}`;
        updated = await vehicleApi.update(newId, vehicleData);
      }
      
      await fetchVehicles();
      return updated;
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถบันทึกข้อมูลรถได้');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [vehicles, fetchVehicles]);

  /**
   * 🆙 บันทึกข้อมูลรถแบบกลุ่ม (Bulk Upsert)
   * 🚩 รองรับ Excel และการรับรถหลายคันพร้อมกัน
   */
  const bulkUpsertVehicles = useCallback(async (vehiclesData: (Partial<MasterVehicle> & { chassis_no: string })[]) => {
    setIsLoading(true);
    try {
      const results = await vehicleApi.bulkUpdate(vehiclesData);
      await fetchVehicles();
      return results;
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถบันทึกข้อมูลรถแบบกลุ่มได้');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchVehicles]);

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
    setIsLoading(true);
    try {
      await vehicleApi.delete(chassisNo);
      await fetchVehicles();
    } catch (err: any) {
      setError('ลบข้อมูลรถไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  }, [fetchVehicles]);

  return {
    vehicles,
    isLoading,
    error,
    refresh: fetchVehicles,
    findByChassis,
    upsertVehicle,
    bulkUpsertVehicles, // 🔑 พร้อมให้หน้าจอเรียกใช้แล้วครับ!
    updateStockStatus,
    updateCost,
    deleteVehicle
  };
};
