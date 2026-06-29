import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';

export const useSetupWarehouse = () => {
  const { data, loading, error, refetch, createData, updateData, deleteData } = useStWarehouses();
  return {
    items: data,
    loading,
    error,
    refetch,
    createData,
    updateData,
    deleteData
  };
};

import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';

export const useSetupWarehouse = () => {
  const { data, loading, error, refetch, createData, updateData, deleteData } = useStWarehouses();
  return {
    items: data,
    loading,
    error,
    refetch,
    createData,
    updateData,
    deleteData,
  };
};
