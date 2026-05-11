import { useCallback } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { MasterVehicle, StockStatus } from '../types';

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
 * เป็น "Single Source of Truth" ของข้อมูลรถทั้งระบบ
 * ใช้สำหรับจัดการข้อมูลรถแบบ Real-time ข้าม Module (Receive -> Cost -> Repair -> Edit)
 */
export const useVehicleMaster = () => {
  const [vehicles, setVehicles] = useLocalStorage<MasterVehicle[]>(MASTER_VEHICLE_KEY, INITIAL_VEHICLES);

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
  const upsertVehicle = useCallback((vehicleData: Partial<MasterVehicle> & { chassis_no: string }) => {
    setVehicles(prev => {
      const existingIdx = prev.findIndex(v => v.chassis_no === vehicleData.chassis_no);
      const now = new Date().toISOString();
      
      if (existingIdx > -1) {
        // Update existing
        const updated = [...prev];
        const existing = updated[existingIdx];
        if (existing) {
          updated[existingIdx] = {
            ...existing,
            ...vehicleData,
            vehicle_id: vehicleData.vehicle_id ?? existing.vehicle_id,
            updated_at: now
          } as MasterVehicle;
        }
        return updated;
      } else {
        // Insert new
        const newVehicle: MasterVehicle = {
          vehicle_id: `VEH-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
          brand_name: '',
          model_name: '',
          color_name: '',
          engine_no: '',
          engine_size: 0,
          manufacture_year: new Date().getFullYear(),
          branch_id: 0,
          branch_name: '',
          warehouse_id: 0,
          warehouse_name: '',
          stock_status: 'พร้อมขาย',
          condition: 'ใหม่',
          created_by: 'system',
          created_at: now,
          updated_at: now,
          ...vehicleData
        };
        return [...prev, newVehicle];
      }
    });
  }, [setVehicles]);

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
  const deleteVehicle = useCallback((chassisNo: string) => {
    setVehicles(prev => prev.filter(v => v.chassis_no !== chassisNo));
  }, [setVehicles]);

  return {
    vehicles,
    findByChassis,
    upsertVehicle,
    updateStockStatus,
    updateCost,
    deleteVehicle
  };
};
