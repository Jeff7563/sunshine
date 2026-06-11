import { useCallback, useState, useEffect } from 'react';

import type { MasterVehicle, StockStatus } from '../types';
import { vehicleApi } from '../services/vehicleApi';



/**
 * 🛰️ useVehicleMaster
 * ทำหน้าที่เป็นหัวใจหลักในการจัดการข้อมูลรถ (Single Source of Truth)
 * ใช้สำหรับจัดการข้อมูลรถแบบ Real-time ข้าม Module (Receive -> Cost -> Repair -> Edit)
 */
export const useVehicleMaster = () => {
  const [vehicles, setVehicles] = useState<MasterVehicle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicles = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await vehicleApi.getAll();
      setVehicles(data);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดึงข้อมูลรถได้');
    } finally {
      setIsLoading(false);
    }
  }, [setVehicles]);

  useEffect(() => {
    void fetchVehicles();
  }, [fetchVehicles]);

  /**
   * 🔎 ค้นหารถด้วยเลขตัวถัง
   */
  const findByChassis = useCallback((chassisNo: string) => {
    return vehicles.find(v => v.chassis_no === chassisNo);
  }, [vehicles]);

  /**
   * 🆙 Upsert (Update or Insert) ข้อมูลรถ
   * ใช้เมื่อมีการรับรถใหม่, แก้ไขรายละเอียด, หรืออัปเดตต้นทุน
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
   * 🏷️ อัปเดตสถานะสต็อก (เช่น เมื่อมีการโอนย้าย หรือจอง)
   */
  const updateStockStatus = useCallback(async (chassisNo: string, status: StockStatus, branchInfo?: { id: number, name: string }, warehouseInfo?: { id: number, name: string }) => {
    try {
      const existing = vehicles.find(v => v.chassis_no === chassisNo);
      if (!existing) return;
      await vehicleApi.update(existing.vehicle_id, {
        stock_status: status,
        ...(branchInfo && { branch_id: branchInfo.id, branch_name: branchInfo.name }),
        ...(warehouseInfo && { warehouse_id: warehouseInfo.id, warehouse_name: warehouseInfo.name })
      });
      await fetchVehicles();
    } catch (err) {
      console.error('Failed to update stock status', err);
    }
  }, [vehicles, fetchVehicles]);

  /**
   * 💰 อัปเดตราคาต้นทุน (Synced from Stock Cost)
   */
  const updateCost = useCallback(async (chassisNo: string, costData: { cost_price: number, vat_amount: number, total_cost: number }) => {
    try {
      const existing = vehicles.find(v => v.chassis_no === chassisNo);
      if (!existing) return;
      await vehicleApi.update(existing.vehicle_id, costData);
      await fetchVehicles();
    } catch (err) {
      console.error('Failed to update cost', err);
    }
  }, [vehicles, fetchVehicles]);

  /**
   * ❌ ลบข้อมูลรถ (ใช้ด้วยความระมัดระวัง)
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
    fetchVehicles,
    findByChassis,
    upsertVehicle,
    bulkUpsertVehicles,
    updateStockStatus,
    updateCost,
    deleteVehicle
  };
};
