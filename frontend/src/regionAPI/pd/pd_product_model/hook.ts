// RegionAPI: Hook layer
// File: pd\pd_product_model\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { pdProductModelAPI } from './api';
import type { PdProductModelRecord, PdProductModelUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductModel = (brandId?: number) => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductModel', brandId];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductModelAPI.listModels(filterBrandId),
      });

      const createModelMutation = useMutation({
        mutationFn: (payload: PdProductModelUpsertPayload) => pdProductModelAPI.createModel(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductModel'] }),
      });

      const updateModelMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductModelUpsertPayload }) => pdProductModelAPI.updateModel(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductModel'] }),
      });

      const deleteModelMutation = useMutation({
        mutationFn: (id: number) => pdProductModelAPI.deleteModel(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductModel'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createModel: (payload: PdProductModelUpsertPayload) => createModelMutation.mutateAsync(payload),
    updateModel: (id: number, payload: PdProductModelUpsertPayload) => updateModelMutation.mutateAsync({ id, payload }),
    deleteModel: (id: number) => deleteModelMutation.mutateAsync(id),
  };
};
