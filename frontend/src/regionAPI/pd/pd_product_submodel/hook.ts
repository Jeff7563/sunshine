// RegionAPI: Hook layer
// File: pd\pd_product_submodel\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { pdProductSubmodelAPI } from './api';
import type { PdProductSubmodelRecord, PdProductSubmodelUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductSubmodel = (modelId?: number) => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductSubmodel', modelId];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductSubmodelAPI.listSubmodels(filterModelId),
      });

      const createSubmodelMutation = useMutation({
        mutationFn: (payload: PdProductSubmodelUpsertPayload) => pdProductSubmodelAPI.createSubmodel(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSubmodel'] }),
      });

      const updateSubmodelMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductSubmodelUpsertPayload }) => pdProductSubmodelAPI.updateSubmodel(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSubmodel'] }),
      });

      const deleteSubmodelMutation = useMutation({
        mutationFn: (id: number) => pdProductSubmodelAPI.deleteSubmodel(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSubmodel'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createSubmodel: (payload: PdProductSubmodelUpsertPayload) => createSubmodelMutation.mutateAsync(payload),
    updateSubmodel: (id: number, payload: PdProductSubmodelUpsertPayload) => updateSubmodelMutation.mutateAsync({ id, payload }),
    deleteSubmodel: (id: number) => deleteSubmodelMutation.mutateAsync(id),
  };
};
