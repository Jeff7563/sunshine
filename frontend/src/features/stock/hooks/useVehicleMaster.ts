import { useCallback, useState, useEffect, useMemo } from 'react';

import type { MasterVehicle, StockStatus } from '../types';
import { vehicleApi } from '../services/vehicleApi';
import { usePdMasterVehicle } from '@/regionAPI/pd/pd_master_vehicle/hook';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';

/**
 * 🛰️ useVehicleMaster
 * ทำหน้าที่เป็นหัวใจหลักในการจัดการข้อมูลรถ (Single Source of Truth)
 * Refactored to use regionAPI for Master Data (Phase 1)
 */
export const useVehicleMaster = () => {
  // ดึงข้อมูล Master Data จาก regionAPI
  const { data: masterVehiclesRaw = [], loading: loadingMaster } = usePdMasterVehicle();
  const { data: stockBalances = [], loading: loadingStock, loadData: fetchStockBalances } = useStVehicleStockBalance();
  const { data: warehouses = [] } = useStWarehouses();
  const { data: brands = [] } = usePdProductBrand();
  const { data: models = [] } = usePdProductModel();
  const { data: colors = [] } = usePdProductColor();
  const { data: branches = [] } = useOgBranch();

  // สำรองข้อมูลเก่าจาก legacy API ไว้เผื่อการทำ fallback/mutation
  const [legacyVehicles, setLegacyVehicles] = useState<MasterVehicle[]>([]);
  const [isLegacyLoading, setIsLegacyLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLegacyVehicles = useCallback(async () => {
    setIsLegacyLoading(true);
    try {
      const data = await vehicleApi.getAll();
      setLegacyVehicles(data);
    } catch (err: any) {
      console.warn('Legacy API fetch failed, relying on regionAPI exclusively');
    } finally {
      setIsLegacyLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    fetchStockBalances();
    fetchLegacyVehicles();
  }, [fetchStockBalances, fetchLegacyVehicles]);

  useEffect(() => {
    void fetchLegacyVehicles();
  }, [fetchLegacyVehicles]);

  // แมปข้อมูลจาก regionAPI ให้ตรงกับ MasterVehicle interface เพื่อให้ UI เดิมทำงานได้
  const mappedVehicles = useMemo(() => {
    if (!stockBalances.length && legacyVehicles.length > 0) {
      return legacyVehicles;
    }

    return stockBalances.map(stock => {
      // 1. หา Master Vehicle (รหัสสินค้า)
      const pdMaster = masterVehiclesRaw.find(m => m.vehicle_id === stock.vehicle_id);
      
      // 2. หาข้อมูล Parameter
      const brand = brands.find(b => b.id === pdMaster?.brand_id);
      const model = models.find(m => m.id === pdMaster?.model_id);
      const color = colors.find(c => c.id === pdMaster?.color_id);
      const warehouse = warehouses.find(w => w.id === stock.warehouse_id);
      const branch = branches.find(b => b.og_branch_code === warehouse?.branch_code);

      // 3. Fallback ไปหา legacy record เผื่อมีฟิลด์ contract_no, cost_price ที่ยังไม่ได้ย้ายไป regionAPI
      const legacy = legacyVehicles.find(l => l.chassis_no === stock.chassis_number);

      return {
        vehicle_id: String(stock.st_vehicle_stock_balance_id),
        chassis_no: stock.chassis_number || 'N/A',
        engine_no: stock.engine_number || 'N/A',
        brand_name: brand?.name || legacy?.brand_name || 'Unknown',
        model_name: model?.name || legacy?.model_name || 'Unknown',
        sub_model: legacy?.sub_model,
        color_name: color?.name || legacy?.color_name || '-',
        engine_size: legacy?.engine_size || 0,
        manufacture_year: legacy?.manufacture_year || new Date().getFullYear(),
        license_plate: legacy?.license_plate || '',
        
        branch_id: branch?.og_branch_id || legacy?.branch_id || 0,
        branch_name: branch?.og_branch_name || legacy?.branch_name || '-',
        warehouse_id: stock.warehouse_id || legacy?.warehouse_id || 0,
        warehouse_name: warehouse?.warehouse_name || legacy?.warehouse_name || '-',
        
        stock_status: (legacy?.stock_status || (stock.status === 'AVAILABLE' ? 'พร้อมขาย' : stock.status)) as StockStatus,
        condition: legacy?.condition || 'รถใหม่',
        
        cost_price: legacy?.cost_price,
        vat_amount: legacy?.vat_amount,
        total_cost: legacy?.total_cost,
        sale_price_vat: legacy?.sale_price_vat,
        contract_no: legacy?.contract_no,
        receive_id: legacy?.receive_id,
        receive_date: legacy?.receive_date,
        
        created_by: legacy?.created_by || 'system',
        created_at: stock.created_at || legacy?.created_at || new Date().toISOString(),
        updated_at: stock.updated_at || legacy?.updated_at || new Date().toISOString(),
      } as MasterVehicle;
    });
  }, [stockBalances, masterVehiclesRaw, brands, models, colors, warehouses, branches, legacyVehicles]);

  const baseVehicles = mappedVehicles.length > 0 ? mappedVehicles : legacyVehicles;
  
  const vehicles = useMemo(() => {
    // 🟢 MOCK DATA สำหรับทดสอบ Step 6 (การโอนหลายคลังใน 1 สาขา)
    const mockVehicles: MasterVehicle[] = [
      {
        vehicle_id: 'MOCK-001', chassis_no: 'MOCK-CHASSIS-W1-001', engine_no: 'ENG-001', brand_name: 'HONDA', model_name: 'WAVE 110i', color_name: 'แดง-ดำ', engine_size: 110, manufacture_year: 2024,
        branch_id: 1, branch_name: 'สำนักงานใหญ่', warehouse_id: 1, warehouse_name: 'คลังสินค้ารถใหม่', stock_status: 'พร้อมขาย', condition: 'รถใหม่',
        created_by: 'system', created_at: new Date().toISOString(), updated_at: new Date().toISOString()
      } as unknown as MasterVehicle,
      {
        vehicle_id: 'MOCK-002', chassis_no: 'MOCK-CHASSIS-W1-002', engine_no: 'ENG-002', brand_name: 'YAMAHA', model_name: 'FINO', color_name: 'ชมพู', engine_size: 115, manufacture_year: 2024,
        branch_id: 1, branch_name: 'สำนักงานใหญ่', warehouse_id: 1, warehouse_name: 'คลังสินค้ารถใหม่', stock_status: 'พร้อมขาย', condition: 'รถใหม่',
        created_by: 'system', created_at: new Date().toISOString(), updated_at: new Date().toISOString()
      } as unknown as MasterVehicle,
      {
        vehicle_id: 'MOCK-003', chassis_no: 'MOCK-CHASSIS-W2-001', engine_no: 'ENG-003', brand_name: 'HONDA', model_name: 'SCOOPY', color_name: 'ขาว', engine_size: 110, manufacture_year: 2022,
        branch_id: 1, branch_name: 'สำนักงานใหญ่', warehouse_id: 2, warehouse_name: 'คลังสินค้ารถมือสอง', stock_status: 'พร้อมขาย', condition: 'มือสอง',
        created_by: 'system', created_at: new Date().toISOString(), updated_at: new Date().toISOString()
      } as unknown as MasterVehicle,
      {
        vehicle_id: 'MOCK-004', chassis_no: 'MOCK-CHASSIS-W3-001', engine_no: 'ENG-004', brand_name: 'VESPA', model_name: 'SPRINT 150', color_name: 'ดำ', engine_size: 150, manufacture_year: 2023,
        branch_id: 1, branch_name: 'สำนักงานใหญ่', warehouse_id: 3, warehouse_name: 'คลังสินค้าซ่อม/รอประมูล', stock_status: 'พร้อมขาย', condition: 'มือสอง',
        created_by: 'system', created_at: new Date().toISOString(), updated_at: new Date().toISOString()
      } as unknown as MasterVehicle
    ];

    // Merge mock data, avoiding duplicates if already exists
    const existingIds = new Set(baseVehicles.map(v => v.chassis_no));
    return [...baseVehicles, ...mockVehicles.filter(m => !existingIds.has(m.chassis_no))];
  }, [baseVehicles]);

  const isLoading = loadingMaster || loadingStock || isLegacyLoading;

  const findByChassis = useCallback((chassisNo: string) => {
    return vehicles.find(v => v.chassis_no === chassisNo);
  }, [vehicles]);

  // Mutators ยังคงใช้ legacy API ชั่วคราวจนกว่า Phase 2 (Core Operations) จะเสร็จสิ้น
  const upsertVehicle = useCallback(async (vehicleData: Partial<MasterVehicle> & { chassis_no: string, vehicle_id?: string }) => {
    try {
      const existing = legacyVehicles.find(v => 
        (vehicleData.vehicle_id && v.vehicle_id === vehicleData.vehicle_id) || 
        v.chassis_no === vehicleData.chassis_no
      );

      let updated;
      if (existing) {
        updated = await vehicleApi.update(existing.vehicle_id, vehicleData);
      } else {
        const newId = vehicleData.vehicle_id || `VEH-NEW-${Date.now()}`;
        updated = await vehicleApi.update(newId, vehicleData);
      }
      await refresh();
      return updated;
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถบันทึกข้อมูลรถได้');
      throw err;
    }
  }, [legacyVehicles, refresh]);

  const bulkUpsertVehicles = useCallback(async (vehiclesData: (Partial<MasterVehicle> & { chassis_no: string })[]) => {
    try {
      const results = await vehicleApi.bulkUpdate(vehiclesData);
      await refresh();
      return results;
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถบันทึกข้อมูลรถแบบกลุ่มได้');
      throw err;
    }
  }, [refresh]);

  const updateStockStatus = useCallback(async (chassisNo: string, status: StockStatus, branchInfo?: { id: number, name: string }, warehouseInfo?: { id: number, name: string }) => {
    try {
      const existing = legacyVehicles.find(v => v.chassis_no === chassisNo);
      if (!existing) return;
      await vehicleApi.update(existing.vehicle_id, {
        stock_status: status,
        ...(branchInfo && { branch_id: branchInfo.id, branch_name: branchInfo.name }),
        ...(warehouseInfo && { warehouse_id: warehouseInfo.id, warehouse_name: warehouseInfo.name })
      });
      await refresh();
    } catch (err) {
      console.error('Failed to update stock status', err);
    }
  }, [legacyVehicles, refresh]);

  const updateCost = useCallback(async (chassisNo: string, costData: { cost_price: number, vat_amount: number, total_cost: number }) => {
    try {
      const existing = legacyVehicles.find(v => v.chassis_no === chassisNo);
      if (!existing) return;
      await vehicleApi.update(existing.vehicle_id, costData);
      await refresh();
    } catch (err) {
      console.error('Failed to update cost', err);
    }
  }, [legacyVehicles, refresh]);

  const deleteVehicle = useCallback(async (chassisNo: string) => {
    try {
      await vehicleApi.delete(chassisNo);
      await refresh();
    } catch (err: any) {
      setError('ลบข้อมูลรถไม่สำเร็จ');
    }
  }, [refresh]);

  return {
    vehicles,
    isLoading,
    error,
    refresh,
    fetchVehicles: refresh,
    findByChassis,
    upsertVehicle,
    bulkUpsertVehicles,
    updateStockStatus,
    updateCost,
    deleteVehicle
  };
};
