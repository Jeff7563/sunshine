// RegionAPI: Hook layer
// File: pd\pd_product_price\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { pdProductPriceAPI } from './api';
import type {
  PdProductPriceRecord,
  PdProductPriceUpsertPayload,
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductPrice = () => {

    const queryClient = useQueryClient();
    const queryKey = ['pdProductPrice'];

    const query = useQuery({
      queryKey,
      queryFn: () => pdProductPriceAPI.listPrices(),
    });

    const createPriceMutation = useMutation({
      mutationFn: (payload: PdProductPriceUpsertPayload) => pdProductPriceAPI.createPrice(payload),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductPrice'] }),
    });

    const updatePriceMutation = useMutation({
      mutationFn: ({ id, payload }: { id: number, payload: PdProductPriceUpsertPayload }) => pdProductPriceAPI.updatePrice(id, payload),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductPrice'] }),
    });

    const deletePriceMutation = useMutation({
      mutationFn: (id: number) => pdProductPriceAPI.deletePrice(id),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductPrice'] }),
    });

  const data: PdProductPriceRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createPrice: (payload: PdProductPriceUpsertPayload) => createPriceMutation.mutateAsync(payload),
    updatePrice: (id: number, payload: PdProductPriceUpsertPayload) => updatePriceMutation.mutateAsync({ id, payload }),
    deletePrice: (id: number) => deletePriceMutation.mutateAsync(id),
  };
};
