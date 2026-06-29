import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';

const mockWarehouses = [
  { id: 1, warehouse_code: 'WH001', warehouse_name: 'คลังสินค้ารถใหม่', main_warehouse_id: 1, og_branch_id: 1, branch_code: 'BR001', branch_name: 'สำนักงานใหญ่', location_text: '', is_active: true, company_os_id: null, created_by: null, updated_by: null },
  { id: 2, warehouse_code: 'WH002', warehouse_name: 'คลังสินค้ารถมือสอง', main_warehouse_id: 2, og_branch_id: 1, branch_code: 'BR001', branch_name: 'สำนักงานใหญ่', location_text: '', is_active: true, company_os_id: null, created_by: null, updated_by: null },
  { id: 3, warehouse_code: 'WH003', warehouse_name: 'คลังสินค้าซ่อม/รอประมูล', main_warehouse_id: 3, og_branch_id: 1, branch_code: 'BR001', branch_name: 'สำนักงานใหญ่', location_text: '', is_active: true, company_os_id: null, created_by: null, updated_by: null },
];

export const useSetupWarehouse = () => {
  const { data, loading, error, refetch, createData, updateData, deleteData } = useStWarehouses();
  
  const mergedData = data ? [...data] : [];
  mockWarehouses.forEach(mw => {
    if (!mergedData.find(d => d.id === mw.id)) {
      mergedData.push(mw as any);
    }
  });

  return {
    items: mergedData,
    loading,
    error,
    refetch,
    createData,
    updateData,
    deleteData
  };
};
