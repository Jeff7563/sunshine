// RegionAPI: Hook layer
// File: pd\pd_product_submodel\hook.ts
// Purpose: Wrap API calls with React Query (data/loading/error) and CRUD helper methods.

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { pdProductSubmodelAPI } from './api';
import type {
  PdProductSubmodelRecord,
  PdProductSubmodelUpsertPayload,
} from './types';

export const usePdProductSubmodel = (modelId?: number) => {
  const queryClient = useQueryClient();
  const queryKey = ['pdProductSubmodel', modelId];

  const query = useQuery({
    queryKey,
    queryFn: () => pdProductSubmodelAPI.listSubmodels(modelId),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['pdProductSubmodel'] });

  const createSubmodel = async (payload: PdProductSubmodelUpsertPayload) => {
    await pdProductSubmodelAPI.createSubmodel(payload);
    await invalidate();
  };

  const updateSubmodel = async (id: number, payload: PdProductSubmodelUpsertPayload) => {
    await pdProductSubmodelAPI.updateSubmodel(id, payload);
    await invalidate();
  };

  const deleteSubmodel = async (id: number) => {
    await pdProductSubmodelAPI.deleteSubmodel(id);
    await invalidate();
  };

  const data: PdProductSubmodelRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลรุ่นย่อยสินค้าได้' : null,
    refetch: query.refetch,
    createSubmodel,
    updateSubmodel,
    deleteSubmodel,
  };
};
