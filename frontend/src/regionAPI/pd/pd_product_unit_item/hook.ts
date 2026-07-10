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

    const createUnitItemMutation = useMutation({
        mutationFn: (payload: ProductUnitItemUpsertPayload) => pdProductUnitItemAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const createUnitItem = async (payload: ProductUnitItemUpsertPayload): Promise<boolean> => {
        try {
            await createUnitItemMutation.mutateAsync(payload);
            return true;
        } catch { return false; }
    };

    const updateUnitItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: ProductUnitItemUpsertPayload }) => pdProductUnitItemAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const updateUnitItem = async (id: number, payload: ProductUnitItemUpsertPayload): Promise<boolean> => {
        try {
            await updateUnitItemMutation.mutateAsync({ id, payload });
            return true;
        } catch { return false; }
    };

    const deleteUnitItemMutation = useMutation({
        mutationFn: (id: number) => pdProductUnitItemAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const deleteUnitItem = async (id: number): Promise<boolean> => {
        try {
            await deleteUnitItemMutation.mutateAsync(id);
            return true;
        } catch { return false; }
    };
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
