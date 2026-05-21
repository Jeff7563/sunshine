import { useCallback, useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { MasterVehicle, StockStatus } from '../types';
import { vehicleApi } from '../services/vehicleApi';

const MASTER_VEHICLE_KEY = 'sunshine_vehicle_master_v2';

const INITIAL_VEHICLES: MasterVehicle[] = [
  {
    vehicle_id: 'VEH-INIT-001',
    chassis_no: 'JF4SD54A234500001',
    engine_no: 'SD54E1234501',
    brand_name: 'Honda',
    model_name: 'CB150R',
    color_name: 'สีดำ',
    engine_size: 150,
    manufacture_year: 2024,
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 1,
    warehouse_name: 'คลังหลัก',
    stock_status: 'พร้อมขาย',
    condition: 'ใหม่',
    receive_id: 'RCV-2026-0001',
    receive_date: '2026-04-15',
    created_by: 'system',
    created_at: '2026-04-15T08:00:00Z',
    updated_at: '2026-04-15T08:00:00Z'
  },
  {
    vehicle_id: 'VEH-INIT-002',
    chassis_no: 'TE594ST5401',
    engine_no: 'AS6510ASTA',
    brand_name: 'Yamaha',
    model_name: 'XMAX 300',
    color_name: 'สีน้ำเงิน-เทา',
    engine_size: 300,
    manufacture_year: 2025,
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 2,
    warehouse_name: 'คลังรถใหม่',
    stock_status: 'พร้อมขาย',
    condition: 'ใหม่',
    receive_id: 'RCV-2026-0002',
    receive_date: '2026-05-01',
    contract_no: 'CON-2026-0099',
    sale_date: '2026-05-07',
    created_by: 'admin',
    created_at: '2026-05-01T09:00:00Z',
    updated_at: '2026-05-01T09:00:00Z'
  },
  {
    vehicle_id: 'VEH-REAL-001',
    chassis_no: 'REAL-CASE-TEST-001',
    engine_no: 'ENG-999-XYZ',
    brand_name: 'Yamaha',
    model_name: 'XMAX 300',
    color_name: 'แดง-ดำ',
    engine_size: 300,
    manufacture_year: 2025,
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    warehouse_id: 3,
    warehouse_name: 'คลังสาขาเชียงใหม่',
    stock_status: 'จองแล้ว',
    condition: 'ใหม่',
    contract_no: 'CNT-2026-8888',
    sale_date: '2026-05-10',
    sale_type: 'H',
    grade_in: 'A+',
    grade_out: 'A',
    mileage: 15,
    key_no: 'KEY-X-001',
    transfer_no: 'TRF-2026-005',
    transfer_date: '2026-05-01',
    ref_no: 'REF-AUTO-99',
    vehicle_registration: 'ชบ-999 ชลบุรี',
    edit_reason: 'พบรอยขีดข่วนหลังขนย้าย จึงปรับเกรดลงจาก A+ เป็น A',
    created_by: 'admin',
    created_at: '2026-05-01T09:00:00Z',
    updated_at: '2026-05-01T09:00:00Z'
  }
];

/**
 * 🛰️ useVehicleMaster
 * ทำหน้าที่เป็นหัวใจหลักในการจัดการข้อมูลรถ (Single Source of Truth)
 * ใช้สำหรับจัดการข้อมูลรถแบบ Real-time ข้าม Module (Receive -> Cost -> Repair -> Edit)
 */
export const useVehicleMaster = () => {
  const [vehicles, setVehicles] = useLocalStorage<MasterVehicle[]>(MASTER_VEHICLE_KEY, INITIAL_VEHICLES);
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
  const updateStockStatus = useCallback((chassisNo: string, status: StockStatus, branchInfo?: { id: number, name: string }, warehouseInfo?: { id: number, name: string }) => {
    setVehicles(prev => prev.map(v => {
      if (v.chassis_no !== chassisNo) return v;
      return {
        ...v,
        stock_status: status,
        ...(branchInfo && { branch_id: branchInfo.id, branch_name: branchInfo.name }),
        ...(warehouseInfo && { warehouse_id: warehouseInfo.id, warehouse_name: warehouseInfo.name }),
        updated_at: new Date().toISOString()
      };
    }));
  }, [setVehicles]);

  /**
   * 💰 อัปเดตราคาต้นทุน (Synced from Stock Cost)
   */
  const updateCost = useCallback((chassisNo: string, costData: { cost_price: number, vat_amount: number, total_cost: number }) => {
    setVehicles(prev => prev.map(v => {
      if (v.chassis_no !== chassisNo) return v;
      return {
        ...v,
        ...costData,
        updated_at: new Date().toISOString()
      };
    }));
  }, [setVehicles]);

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
