import { useStWarehouses } from './queries';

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
