// RegionAPI: Hook layer
// File: pd\pd_product_model\hook.ts
// Purpose: Wrap API calls with React Query (data/loading/error) and CRUD helper methods.

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { pdProductModelAPI } from './api';
import type { PdProductModelRecord, PdProductModelUpsertPayload } from './types';

export const usePdProductModel = (brandId?: number) => {
  const queryClient = useQueryClient();
  const queryKey = ['pdProductModel', brandId];

  const query = useQuery({
    queryKey,
    queryFn: () => pdProductModelAPI.listModels(brandId),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['pdProductModel'] });

  const createModel = async (payload: PdProductModelUpsertPayload) => {
    const result = await pdProductModelAPI.createModel(payload);
    await invalidate();
    return result;
  };

  const updateModel = async (id: number, payload: PdProductModelUpsertPayload) => {
    const result = await pdProductModelAPI.updateModel(id, payload);
    await invalidate();
    return result;
  };

  const deleteModel = async (id: number) => {
    await pdProductModelAPI.deleteModel(id);
    await invalidate();
  };

  const data: PdProductModelRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลรุ่นสินค้าได้' : null,
    refetch: query.refetch,
    createModel,
    updateModel,
    deleteModel,
  };
};
