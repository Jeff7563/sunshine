import { 
  getInsInsuranceTypes, 
  createInsInsuranceType as apiCreate, 
  updateInsInsuranceType as apiUpdate, 
  deleteInsInsuranceType as apiDelete 
} from './api';
import type { InsInsuranceTypeRecord, InsInsuranceTypeUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useInsInsuranceTypes = () => {

      const queryClient = useQueryClient();
      const queryKey = ['insInsuranceTypes'];

      const query = useQuery({
        queryKey,
        queryFn: () => apiDelete(id),
      });

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const items = await getInsInsuranceTypes();
      setData(items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);
  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem,
    updateItem,
    deleteItem
  };
};
