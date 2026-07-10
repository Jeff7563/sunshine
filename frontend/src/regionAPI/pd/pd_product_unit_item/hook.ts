import { ProductUnitItemRecord } from '@/regionAPI/pd/pd_product_unit_item/types';
// RegionAPI: Hook layer
// File: pd\pd_product_unit_item\hook.ts
import { pdProductUnitItemAPI } from './api';
import type { ProductUnitItemUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductUnitItem = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductUnitItem'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductUnitItemAPI.list(),
      });

    const createUnitItem = useCallback(async (payload: ProductUnitItemUpsertPayload): Promise<boolean> => {
        setError(null);
        try {
            await pdProductUnitItemAPI.create(payload);
            await fetchUnitItems();
            return true;
        } catch (err: any) {
            setError(err.message || 'ไม่สามารถเพิ่มหน่วยนับได้');
            return false;
        }
    }, [fetchUnitItems]);

    const updateUnitItem = useCallback(async (id: number, payload: ProductUnitItemUpsertPayload): Promise<boolean> => {
        setError(null);
        try {
            await pdProductUnitItemAPI.update(id, payload);
            await fetchUnitItems();
            return true;
        } catch (err: any) {
            setError(err.message || 'ไม่สามารถแก้ไขหน่วยนับได้');
            return false;
        }
    }, [fetchUnitItems]);

    const deleteUnitItem = useCallback(async (id: number): Promise<boolean> => {
        setError(null);
        try {
            await pdProductUnitItemAPI.delete(id);
            await fetchUnitItems();
            return true;
        } catch (err: any) {
            setError(err.message || 'ไม่สามารถลบหน่วยนับได้');
            return false;
        }
    }, [fetchUnitItems]);
    return {
        data: query.data || [],
        loading: query.isLoading,
        error: query.isError ? 'เกิดข้อผิดพลาด' : null,
        refetch: query.refetch,
        createUnitItem,
        updateUnitItem,
        deleteUnitItem,
    };
};
