import { useState, useCallback, useEffect, useMemo } from 'react';
import type { WarehouseItem, WarehouseFormData } from '../types';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';

/**
 * Refactored to map regionAPI st_warehouses to legacy UI WarehouseItem
 */
export const useSetupWarehouse = () => {
  const { 
    data: regionWarehouses, 
    loading: loadingRegion, 
    error: errorRegion, 
    refetch, 
    createData, 
    updateData, 
    deleteData: removeData 
  } = useStWarehouses();

  const [error, setError] = useState<string | null>(null);

  const items = useMemo<WarehouseItem[]>(() => {
    return regionWarehouses.map(w => ({
      id: w.id,
      warehouse_id: w.id,
      warehouse_code: w.warehouse_code || '',
      warehouse_name: w.warehouse_name || '',
      branch_id: 0, // In st_warehouses, branch is mapped by branch_code, setting 0 as fallback or we can lookup
      branch_name: w.branch_code || '', // Map branch_code to branch_name for UI display if necessary
      warehouse_type: w.warehouse_type as any || 'available_for_sale',
      remarks: w.location_text || '',
      is_active: w.is_active ?? true,
    }));
  }, [regionWarehouses]);

  const addItem = useCallback(async (data: WarehouseFormData): Promise<boolean> => {
    setError(null);
    try {
      await createData({
        warehouse_code: data.warehouse_code,
        warehouse_name: data.warehouse_name,
        warehouse_type: data.warehouse_type || 'available_for_sale',
        main_warehouse_id: 0,
        branch_code: '', // Note: Should ideally map data.branch_id to branch_code
        location_text: data.remarks || '',
        is_active: data.is_active,
      });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถเพิ่มข้อมูลได้');
      return false;
    }
  }, [createData]);

  const updateItem = useCallback(async (id: number, data: WarehouseFormData): Promise<boolean> => {
    setError(null);
    try {
      await updateData(id, {
        warehouse_code: data.warehouse_code,
        warehouse_name: data.warehouse_name,
        warehouse_type: data.warehouse_type || 'available_for_sale',
        main_warehouse_id: 0,
        branch_code: '', 
        location_text: data.remarks || '',
        is_active: data.is_active,
      });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถแก้ไขข้อมูลได้');
      return false;
    }
  }, [updateData]);

  const deleteItem = useCallback(async (id: number): Promise<boolean> => {
    setError(null);
    try {
      await removeData(id);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลได้');
      return false;
    }
  }, [removeData]);

  return { 
    items, 
    loading: loadingRegion, 
    error: error || errorRegion, 
    addItem, 
    updateItem, 
    deleteItem, 
    refetch 
  };
};
